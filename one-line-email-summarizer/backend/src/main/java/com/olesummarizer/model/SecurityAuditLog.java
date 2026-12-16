package com.olesummarizer.model;

import com.olesummarizer.model.enums.*;
import com.olesummarizer.model.embedded.*;
import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.*;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.TextScore;
import java.time.Instant;
import java.util.*;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
@Document("security_audit_logs")
@CompoundIndex(name = "type_time", def = "{'eventType':1,'timestamp':-1}")
public class SecurityAuditLog {
    @Id private String auditId;
    @Indexed private String userId;       // null for anonymous events (failed login)
    private AuditEventType eventType;
    @Indexed private Instant timestamp;
    private String ip;
    private String description;
}
