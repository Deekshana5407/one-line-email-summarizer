package com.olesummarizer.model.embedded;

import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class PriorityReason {
    private String factor;   // e.g. "VIP Sender", "Deadline detected"
    private int points;
}
