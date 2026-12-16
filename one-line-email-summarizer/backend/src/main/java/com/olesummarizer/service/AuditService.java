package com.olesummarizer.service;

import com.olesummarizer.model.enums.AuditEventType;

public interface AuditService {
    void log(String userId, AuditEventType type, String ip, String description);
}
