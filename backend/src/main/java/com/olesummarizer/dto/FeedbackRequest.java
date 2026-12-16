package com.olesummarizer.dto;

import com.olesummarizer.model.enums.EmailCategory;
import jakarta.validation.constraints.*;

public record FeedbackRequest(
        @NotBlank(message = "summaryId is required") String summaryId,
        Boolean helpful,
        @Min(value = 1, message = "rating must be 1-5") @Max(value = 5, message = "rating must be 1-5") Integer rating,
        @Size(max = 1000, message = "comment is too long (max 1000)") String comment,
        @Size(max = 300, message = "correctedSummary is too long (max 300)") String correctedSummary,
        EmailCategory correctedCategory) {}
