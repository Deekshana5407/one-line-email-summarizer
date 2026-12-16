package com.olesummarizer.model.embedded;

import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class SenderInfo {
    private String name;
    private String address;   // lower-cased
    private String domain;    // derived from address
}
