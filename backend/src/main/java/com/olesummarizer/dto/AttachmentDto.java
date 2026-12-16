package com.olesummarizer.dto;

public record AttachmentDto(String name, String contentType, long sizeBytes, boolean textExtracted, String derivedInfo) {}
