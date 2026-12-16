package com.olesummarizer.dto;

import com.olesummarizer.model.enums.EmailCategory;
import java.time.Instant;

public record DeadlineDto(String emailId, String subject, String senderName, String senderAddress,
                          Instant deadline, String deadlineText, EmailCategory category, int priorityScore,
                          long remainingSeconds, String remaining) {}
