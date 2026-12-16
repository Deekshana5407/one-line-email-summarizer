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
@Document("users")
public class User {
    @Id private String id;
    @Indexed(unique = true) private String email;
    private String name;
    private String avatarUrl;
    @Builder.Default private Set<Role> roles = new HashSet<>(Set.of(Role.ROLE_USER));
    private Provider primaryProvider;
    @Builder.Default private boolean active = true;
    private Instant createdAt;
    private Instant lastLoginAt;
}
