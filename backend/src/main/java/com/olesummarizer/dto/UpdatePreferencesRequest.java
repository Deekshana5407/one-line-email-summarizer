package com.olesummarizer.dto;

import com.olesummarizer.model.enums.SummaryMode;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.Set;

/** Partial update: null fields are left unchanged. */
public record UpdatePreferencesRequest(
        SummaryMode defaultSummaryMode,
        @Size(max = 200, message = "Too many VIP senders (max 200)") Set<@NotBlank @Size(max = 254) String> vipSenders,
        @Size(max = 200, message = "Too many domains (max 200)") Set<@NotBlank @Size(max = 253) String> importantDomains,
        @Size(max = 500, message = "Too many muted senders (max 500)") Set<@NotBlank @Size(max = 254) String> mutedSenders,
        @Valid NotificationPrefsDto notifications,
        @Pattern(regexp = "en|ta|hi", message = "preferredLanguage must be en, ta or hi") String preferredLanguage) {}
