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
@Document("feedback")
@CompoundIndex(name = "user_summary", def = "{'userId':1,'summaryId':1}")
public class Feedback {
    @Id private String id;
    private String userId;
    private String summaryId;
    private String emailId;
    private String modelVersion;
    private Boolean helpful;              // thumbs up / down
    private Integer rating;               // 1-5, optional
    private String comment;
    private String correctedSummary;      // Summary Correction (38-F)
    private EmailCategory correctedCategory;
    @Indexed private Instant timestamp;
}
