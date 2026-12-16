package com.olesummarizer.service.impl;

import com.olesummarizer.dto.*;
import com.olesummarizer.exception.BadRequestException;
import com.olesummarizer.exception.ResourceNotFoundException;
import com.olesummarizer.model.Email;
import com.olesummarizer.model.EngagementLog;
import com.olesummarizer.model.Summary;
import com.olesummarizer.model.enums.EmailCategory;
import com.olesummarizer.model.enums.EngagementAction;
import com.olesummarizer.repository.EmailRepository;
import com.olesummarizer.repository.EngagementLogRepository;
import com.olesummarizer.repository.SummaryRepository;
import com.olesummarizer.service.EmailService;
import com.olesummarizer.util.DtoMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailServiceImpl implements EmailService {
    private static final int MAX_PAGE_SIZE = 50;
    private final SummaryRepository summaries;
    private final EmailRepository emails;
    private final EngagementLogRepository engagement;

    @Override
    public PageResponse<EmailCardDto> listDigest(String userId, int page, int size, String sortBy) {
        int s = Math.min(Math.max(size, 1), MAX_PAGE_SIZE);
        int p = Math.max(page, 0);
        String key = sortBy == null ? "priority" : sortBy.toLowerCase();
        Sort sort = switch (key) {
            case "priority" -> Sort.by(Sort.Direction.DESC, "priorityScore", "receivedAt");
            case "attention" -> Sort.by(Sort.Direction.DESC, "attentionScore", "receivedAt");
            case "date" -> Sort.by(Sort.Direction.DESC, "receivedAt");
            default -> throw new BadRequestException("Unsupported sort '" + sortBy + "'. Use priority, attention or date.");
        };
        Page<Summary> result = summaries.findVisible(userId, Instant.now(), PageRequest.of(p, s, sort));
        return PageResponse.from(result.map(DtoMapper::toCard));
    }

    @Override
    public EmailDetailDto getDetail(String userId, String emailId) {
        Email email = findEmail(userId, emailId);
        Summary summary = summaries.findByEmailIdAndUserId(emailId, userId).orElse(null);
        if (!email.isRead()) {
            email.setRead(true);
            emails.save(email);
        }
        logEngagement(userId, emailId, email.getSender() == null ? null : email.getSender().getAddress(),
                summary == null ? null : summary.getCategory(), EngagementAction.OPENED);
        return DtoMapper.toDetail(email, summary);
    }

    @Override
    public SummaryDto getSummary(String userId, String emailId) {
        return DtoMapper.toSummaryDto(findSummary(userId, emailId));
    }

    @Override
    public EmailCardDto toggleImportant(String userId, String emailId) {
        Summary s = findSummary(userId, emailId);
        s.setUserMarkedImportant(!s.isUserMarkedImportant());
        summaries.save(s);
        if (s.isUserMarkedImportant()) {
            logEngagement(userId, emailId, s.getSenderAddress(), s.getCategory(), EngagementAction.MARKED_IMPORTANT);
        }
        return DtoMapper.toCard(s);
    }

    @Override
    public EmailCardDto snooze(String userId, String emailId, Instant until) {
        if (until == null || !until.isAfter(Instant.now())) {
            throw new BadRequestException("Snooze time must be in the future.");
        }
        Summary s = findSummary(userId, emailId);
        Email e = findEmail(userId, emailId);
        s.setSnoozedUntil(until);
        e.setSnoozedUntil(until);
        summaries.save(s);
        emails.save(e);
        logEngagement(userId, emailId, s.getSenderAddress(), s.getCategory(), EngagementAction.SNOOZED);
        return DtoMapper.toCard(s);
    }

    @Override
    public EmailCardDto unsnooze(String userId, String emailId) {
        Summary s = findSummary(userId, emailId);
        Email e = findEmail(userId, emailId);
        s.setSnoozedUntil(null);
        e.setSnoozedUntil(null);
        summaries.save(s);
        emails.save(e);
        return DtoMapper.toCard(s);
    }

    // ---- helpers: every lookup is scoped by userId, so other users' ids simply look like 404 ----
    private Email findEmail(String userId, String emailId) {
        return emails.findByIdAndUserId(emailId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Email not found."));
    }

    private Summary findSummary(String userId, String emailId) {
        return summaries.findByEmailIdAndUserId(emailId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Summary not available for this email yet."));
    }

    private void logEngagement(String userId, String emailId, String sender, EmailCategory cat, EngagementAction action) {
        try {
            Instant now = Instant.now();
            engagement.save(EngagementLog.builder().userId(userId).emailId(emailId).senderAddress(sender)
                    .category(cat).action(action).timestamp(now).expireAt(now.plus(180, ChronoUnit.DAYS)).build());
        } catch (Exception ex) {
            log.warn("Could not record engagement {} for {}: {}", action, emailId, ex.getMessage());
        }
    }
}
