package com.olesummarizer.service.impl;

import com.olesummarizer.model.SecurityAuditLog;
import com.olesummarizer.model.enums.AuditEventType;
import com.olesummarizer.repository.SecurityAuditLogRepository;
import com.olesummarizer.service.AuditService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.Instant;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuditServiceImpl implements AuditService {
    private final SecurityAuditLogRepository repo;

    @Override
    public void log(String userId, AuditEventType type, String ip, String description) {
        try {
            repo.save(SecurityAuditLog.builder().userId(userId).eventType(type).ip(ip)
                    .description(description).timestamp(Instant.now()).build());
        } catch (Exception e) {
            // auditing must never break the user's request
            log.error("Failed to write audit log {} for {}", type, userId, e);
        }
    }
}
