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
@Document("engagement_logs")
@CompoundIndex(name = "user_email", def = "{'userId':1,'emailId':1}")
public class EngagementLog {
    @Id private String id;
    private String userId;
    private String emailId;
    private String senderAddress;         // lets the re-ranker learn sender preference
    private EmailCategory category;
    private EngagementAction action;
    private Instant timestamp;
    @Indexed(expireAfterSeconds = 0) private Instant expireAt;   // TTL: 180 days
}
