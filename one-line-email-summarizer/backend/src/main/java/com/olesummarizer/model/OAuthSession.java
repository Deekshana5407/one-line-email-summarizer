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
@Document("oauth_sessions")
public class OAuthSession {
    @Id private String id;
    @Indexed private String userId;
    @Indexed(unique = true) private String refreshTokenHash;   // SHA-256 of app refresh token
    private String ip;
    private String userAgent;
    private Instant createdAt;
    @Indexed(expireAfterSeconds = 0) private Instant expiresAt; // TTL: auto-delete at expiry (7 days)
    private boolean revoked;
}
