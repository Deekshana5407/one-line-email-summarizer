package com.olesummarizer.service.impl;

import com.olesummarizer.dto.FeedbackRequest;
import com.olesummarizer.dto.FeedbackResponse;
import com.olesummarizer.exception.BadRequestException;
import com.olesummarizer.exception.ResourceNotFoundException;
import com.olesummarizer.model.Feedback;
import com.olesummarizer.model.Summary;
import com.olesummarizer.repository.FeedbackRepository;
import com.olesummarizer.repository.SummaryRepository;
import com.olesummarizer.service.FeedbackService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;

@Service
@RequiredArgsConstructor
public class FeedbackServiceImpl implements FeedbackService {
    private final FeedbackRepository feedbackRepo;
    private final SummaryRepository summaries;

    @Override
    public FeedbackResponse submit(String userId, FeedbackRequest r) {
        boolean hasSignal = r.helpful() != null || r.rating() != null
                || notBlank(r.comment()) || notBlank(r.correctedSummary()) || r.correctedCategory() != null;
        if (!hasSignal) {
            throw new BadRequestException("Provide at least one of: helpful, rating, comment, correctedSummary, correctedCategory.");
        }
        Summary s = summaries.findByIdAndUserId(r.summaryId(), userId)
                .orElseThrow(() -> new ResourceNotFoundException("Summary not found."));
        Feedback saved = feedbackRepo.save(Feedback.builder()
                .userId(userId).summaryId(s.getId()).emailId(s.getEmailId()).modelVersion(s.getModelVersion())
                .helpful(r.helpful()).rating(r.rating()).comment(trim(r.comment()))
                .correctedSummary(trim(r.correctedSummary())).correctedCategory(r.correctedCategory())
                .timestamp(Instant.now()).build());
        return new FeedbackResponse(saved.getId(), saved.getSummaryId(), saved.getTimestamp());
    }

    private static boolean notBlank(String s) { return s != null && !s.isBlank(); }
    private static String trim(String s) { return s == null ? null : s.trim(); }
}
