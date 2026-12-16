package com.olesummarizer.dto;

import java.time.Instant;

public record FeedbackResponse(String id, String summaryId, Instant timestamp) {}
