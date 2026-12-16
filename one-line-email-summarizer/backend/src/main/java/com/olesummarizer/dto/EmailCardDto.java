package com.olesummarizer.dto;

import com.olesummarizer.model.enums.*;
import java.time.Instant;
import java.util.List;

/** One card in the Smart Email Digest. */
public record EmailCardDto(
        String emailId, String summaryId, String senderName, String senderAddress, String subject,
        String oneLineSummary, EmailCategory category, int priorityScore, int attentionScore,
        double confidenceScore, ConfidenceLevel confidenceLevel, boolean needsReview,
        List<String> keywords, Instant receivedAt, Instant deadline, boolean hasActionItems,
        boolean followUpRequired, boolean potentialSecurityRisk, boolean markedImportant,
        ProcessingStatus status) {}
