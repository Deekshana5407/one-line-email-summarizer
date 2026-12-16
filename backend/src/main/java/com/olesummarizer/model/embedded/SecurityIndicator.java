package com.olesummarizer.model.embedded;

import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class SecurityIndicator {
    private String type;        // SUSPICIOUS_URL, URL_SHORTENER, PHISHING_PHRASE, UNKNOWN_SENDER
    private String detail;
    private String severity;    // LOW / MEDIUM / HIGH  (warning only, never "malicious")
}
