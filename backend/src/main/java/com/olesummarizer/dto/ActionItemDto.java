package com.olesummarizer.dto;

import com.olesummarizer.model.enums.EmailCategory;
import java.time.Instant;

public record ActionItemDto(String emailId, String subject, String senderName, String action,
                            EmailCategory category, int priorityScore, Instant receivedAt) {}
