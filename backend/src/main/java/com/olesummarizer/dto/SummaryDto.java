package com.olesummarizer.dto;

import com.olesummarizer.model.enums.*;
import java.time.Instant;
import java.util.List;
import java.util.Map;

public record SummaryDto(
        String summaryId, String emailId, String oneLineSummary, Map<String, String> modes,
        EmailCategory category, int priorityScore, int attentionScore, List<PriorityReasonDto> priorityReasons,
        double confidenceScore, ConfidenceLevel confidenceLevel, boolean needsReview, Sentiment sentiment,
        List<String> keywords, Instant deadline, String deadlineText, List<String> actionItems,
        boolean followUpRequired, String modelName, String modelVersion, Instant generatedAt,
        ProcessingStatus status, boolean markedImportant, String languageNote) {}
