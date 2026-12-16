package com.olesummarizer.dto;

import com.olesummarizer.model.enums.ProcessingStatus;
import java.time.Instant;
import java.util.List;

public record EmailDetailDto(
        String emailId, String senderName, String senderAddress, String subject, Instant receivedAt,
        String language, String body, boolean read, Instant snoozedUntil, ProcessingStatus processingStatus,
        List<AttachmentDto> attachments, List<SecurityIndicatorDto> securityIndicators,
        SummaryDto summary /* null while still queued/processing */) {}
