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
@Document("emails")
@CompoundIndexes({
    @CompoundIndex(name = "uniq_provider_msg", def = "{'userId':1,'accountId':1,'providerMessageId':1}", unique = true),
    @CompoundIndex(name = "user_received", def = "{'userId':1,'receivedAt':-1}"),
    @CompoundIndex(name = "user_thread", def = "{'userId':1,'threadId':1}"),
    @CompoundIndex(name = "user_sender", def = "{'userId':1,'sender.address':1}")
})
public class Email {
    @Id private String id;
    private String userId;
    private String accountId;
    private Provider provider;
    private String providerMessageId;       // used to fetch the untouched original on demand
    private String threadId;
    private SenderInfo sender;
    private String subject;
    private Instant receivedAt;
    private String cleanedBody;             // preprocessed text only; original stays at the provider
    private String language;                // en / ta / hi / other
    private boolean read;
    @Builder.Default private List<AttachmentInfo> attachments = new ArrayList<>();
    @Builder.Default private List<SecurityIndicator> securityIndicators = new ArrayList<>();
    private Instant snoozedUntil;           // Smart Snooze
    @Indexed private ProcessingStatus processingStatus;
    private Instant createdAt;
    /** TTL for temporary email data (cleaned body). Default: createdAt + 30 days. */
    @Indexed(expireAfterSeconds = 0) private Instant expireAt;
}
