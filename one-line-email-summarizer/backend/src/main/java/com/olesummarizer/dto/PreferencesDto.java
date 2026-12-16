package com.olesummarizer.dto;

import com.olesummarizer.model.enums.SummaryMode;
import java.util.Set;

public record PreferencesDto(SummaryMode defaultSummaryMode, Set<String> vipSenders, Set<String> importantDomains,
                             Set<String> mutedSenders, NotificationPrefsDto notifications, String preferredLanguage) {}
