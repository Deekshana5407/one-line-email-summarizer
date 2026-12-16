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
@Document("summaries")
@CompoundIndexes({
    @CompoundIndex(name = "user_priority", def = "{'userId':1,'priorityScore':-1}"),
    @CompoundIndex(name = "user_category", def = "{'userId':1,'category':1}"),
    @CompoundIndex(name = "user_deadline", def = "{'userId':1,'deadline':1}"),
    @CompoundIndex(name = "user_received", def = "{'userId':1,'receivedAt':-1}")
})
public class Summary {
    @Id private String id;
    @Indexed(unique = true) private String emailId;
    @Indexed private String userId;

    // --- denormalised for one-collection Smart Search (text index below) ---
    @TextIndexed(weight = 3) private String subject;
    @TextIndexed(weight = 2) private String senderName;
    @TextIndexed(weight = 2) private String senderAddress;
    private Instant receivedAt;

    @TextIndexed(weight = 4) private String oneLineSummary;     // <= 20 words
    @Builder.Default private Map<String, String> modes = new HashMap<>(); // SummaryMode name -> text
    @TextIndexed(weight = 3) private List<String> keywords;

    private EmailCategory category;
    private int priorityScore;                                  // 0-100
    private int attentionScore;                                 // 0-100 (feature 38-A)
    @Builder.Default private List<PriorityReason> priorityReasons = new ArrayList<>();
    private double confidenceScore;                             // 0.00-1.00
    private ConfidenceLevel confidenceLevel;
    private boolean needsReview;                                // confidence < 0.55
    private Sentiment sentiment;
    private Instant deadline;
    private String deadlineText;
    @Builder.Default private List<String> actionItems = new ArrayList<>();
    private boolean followUpRequired;

    // --- model version tracking (feature 38-G) ---
    private String modelName;
    private String modelVersion;
    private Instant generatedAt;
    private long processingMs;
    private ProcessingStatus status;
    private String errorMessage;
    private boolean userMarkedImportant;
    private Instant snoozedUntil;                               // mirrors Email.snoozedUntil for fast filtering
    private boolean potentialSecurityRisk;                      // mirrors Email.securityIndicators non-empty
    private String languageNote;                                // limitation notice for unsupported languages
}
