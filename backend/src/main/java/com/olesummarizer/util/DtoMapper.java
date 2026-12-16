package com.olesummarizer.util;

import com.olesummarizer.dto.*;
import com.olesummarizer.model.*;
import com.olesummarizer.model.embedded.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;

/** Entity -> DTO conversion. Controllers never see MongoDB entities. */
public final class DtoMapper {
    private DtoMapper() {}

    private static <T> List<T> nz(List<T> l) { return l == null ? List.of() : l; }

    public static EmailCardDto toCard(Summary s) {
        return new EmailCardDto(s.getEmailId(), s.getId(), s.getSenderName(), s.getSenderAddress(), s.getSubject(),
                s.getOneLineSummary(), s.getCategory(), s.getPriorityScore(), s.getAttentionScore(),
                s.getConfidenceScore(), s.getConfidenceLevel(), s.isNeedsReview(), nz(s.getKeywords()),
                s.getReceivedAt(), s.getDeadline(), !nz(s.getActionItems()).isEmpty(), s.isFollowUpRequired(),
                s.isPotentialSecurityRisk(), s.isUserMarkedImportant(), s.getStatus());
    }

    public static SummaryDto toSummaryDto(Summary s) {
        List<PriorityReasonDto> reasons = nz(s.getPriorityReasons()).stream()
                .map(r -> new PriorityReasonDto(r.getFactor(), r.getPoints())).toList();
        return new SummaryDto(s.getId(), s.getEmailId(), s.getOneLineSummary(),
                s.getModes() == null ? Map.of() : s.getModes(), s.getCategory(), s.getPriorityScore(),
                s.getAttentionScore(), reasons, s.getConfidenceScore(), s.getConfidenceLevel(), s.isNeedsReview(),
                s.getSentiment(), nz(s.getKeywords()), s.getDeadline(), s.getDeadlineText(), nz(s.getActionItems()),
                s.isFollowUpRequired(), s.getModelName(), s.getModelVersion(), s.getGeneratedAt(), s.getStatus(),
                s.isUserMarkedImportant(), s.getLanguageNote());
    }

    public static EmailDetailDto toDetail(Email e, Summary s) {
        SenderInfo sender = e.getSender();
        List<AttachmentDto> atts = nz(e.getAttachments()).stream()
                .map(a -> new AttachmentDto(a.getName(), a.getContentType(), a.getSizeBytes(), a.isTextExtracted(), a.getDerivedInfo()))
                .toList();
        List<SecurityIndicatorDto> sec = nz(e.getSecurityIndicators()).stream()
                .map(i -> new SecurityIndicatorDto(i.getType(), i.getDetail(), i.getSeverity())).toList();
        return new EmailDetailDto(e.getId(), sender == null ? null : sender.getName(),
                sender == null ? null : sender.getAddress(), e.getSubject(), e.getReceivedAt(), e.getLanguage(),
                e.getCleanedBody(), e.isRead(), e.getSnoozedUntil(), e.getProcessingStatus(), atts, sec,
                s == null ? null : toSummaryDto(s));
    }

    public static DeadlineDto toDeadline(Summary s, Instant now) {
        long secs = s.getDeadline().getEpochSecond() - now.getEpochSecond();
        return new DeadlineDto(s.getEmailId(), s.getSubject(), s.getSenderName(), s.getSenderAddress(),
                s.getDeadline(), s.getDeadlineText(), s.getCategory(), s.getPriorityScore(), secs, remainingLabel(secs));
    }

    public static List<ActionItemDto> toActions(Summary s) {
        return nz(s.getActionItems()).stream()
                .map(a -> new ActionItemDto(s.getEmailId(), s.getSubject(), s.getSenderName(), a,
                        s.getCategory(), s.getPriorityScore(), s.getReceivedAt())).toList();
    }

    public static String remainingLabel(long secs) {
        if (secs < 0) return "Overdue";
        long d = secs / 86400, h = (secs % 86400) / 3600, m = (secs % 3600) / 60;
        if (d > 0) return d + "d " + h + "h";
        if (h > 0) return h + "h " + m + "m";
        return Math.max(m, 1) + "m";
    }

    public static PreferencesDto toPrefs(Preferences p) {
        NotificationPrefs n = p.getNotifications() == null ? new NotificationPrefs() : p.getNotifications();
        return new PreferencesDto(p.getDefaultSummaryMode(), p.getVipSenders(), p.getImportantDomains(),
                p.getMutedSenders(), new NotificationPrefsDto(n.isUrgentEmail(), n.isUpcomingDeadline(),
                n.isHighPriority(), n.isActionRequired()), p.getPreferredLanguage());
    }
}
