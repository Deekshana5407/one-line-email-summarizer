package com.olesummarizer.model.embedded;

import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class AttachmentInfo {
    private String name;
    private String contentType;
    private long sizeBytes;
    private boolean textExtracted;      // only PDF/TXT; never executed
    private String derivedInfo;         // attachment-derived info, kept separate from email summary
}
