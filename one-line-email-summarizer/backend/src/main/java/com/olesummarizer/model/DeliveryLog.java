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
@Document("delivery_logs")
@CompoundIndex(name = "user_time", def = "{'userId':1,'deliveredAt':-1}")
public class DeliveryLog {
    @Id private String id;
    private String userId;
    private NotificationType type;
    private String emailId;
    private String message;               // e.g. "Assignment submission deadline is tomorrow."
    private Instant deliveredAt;
    private boolean read;
    @Indexed(expireAfterSeconds = 0) private Instant expireAt;   // TTL: 90 days
}
