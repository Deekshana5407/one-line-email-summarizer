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
@Document("preferences")
public class Preferences {
    @Id private String id;
    @Indexed(unique = true) private String userId;
    @Builder.Default private SummaryMode defaultSummaryMode = SummaryMode.ONE_LINE;
    @Builder.Default private Set<String> vipSenders = new HashSet<>();
    @Builder.Default private Set<String> importantDomains = new HashSet<>();
    @Builder.Default private Set<String> mutedSenders = new HashSet<>();
    @Builder.Default private NotificationPrefs notifications = new NotificationPrefs();
    @Builder.Default private String preferredLanguage = "en";
    /** Learned weights from the lightweight re-ranker: sender/category -> bias. */
    @Builder.Default private Map<String, Double> learnedWeights = new HashMap<>();
    private Instant updatedAt;
}
