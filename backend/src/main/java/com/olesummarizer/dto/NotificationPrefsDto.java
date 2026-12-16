package com.olesummarizer.dto;

public record NotificationPrefsDto(boolean urgentEmail, boolean upcomingDeadline, boolean highPriority, boolean actionRequired) {}
