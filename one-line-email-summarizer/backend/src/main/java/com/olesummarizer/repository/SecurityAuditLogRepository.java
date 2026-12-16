package com.olesummarizer.repository;

import com.olesummarizer.model.SecurityAuditLog;
import com.olesummarizer.model.enums.AuditEventType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface SecurityAuditLogRepository extends MongoRepository<SecurityAuditLog, String> {
    Page<SecurityAuditLog> findAllByOrderByTimestampDesc(Pageable pageable);
    Page<SecurityAuditLog> findByEventTypeOrderByTimestampDesc(AuditEventType type, Pageable pageable);
}
