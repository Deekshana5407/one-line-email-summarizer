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
@Document("email_accounts")
@CompoundIndex(name = "uniq_user_provider_account", def = "{'userId':1,'provider':1,'accountEmail':1}", unique = true)
public class EmailAccount {
    @Id private String id;
    @Indexed private String userId;
    private Provider provider;
    private String accountEmail;
    /** AES-256-GCM encrypted OAuth refresh token. Never serialised to any DTO. */
    private String encryptedRefreshToken;
    private List<String> grantedScopes;          // shown in Privacy Center
    private String gmailHistoryId;               // Gmail incremental sync cursor
    private String graphDeltaLink;               // Outlook delta cursor
    @Builder.Default private SyncStatus syncStatus = SyncStatus.IDLE;
    private Instant lastSyncAt;
    private long emailsProcessed;
    private long emailsPending;
    private String lastError;
    @Builder.Default private boolean connected = true;
    private Instant connectedAt;
}
