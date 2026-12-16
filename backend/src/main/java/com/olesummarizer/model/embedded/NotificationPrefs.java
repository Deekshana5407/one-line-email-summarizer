package com.olesummarizer.model.embedded;

import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class NotificationPrefs {
    @Builder.Default private boolean urgentEmail = true;
    @Builder.Default private boolean upcomingDeadline = true;
    @Builder.Default private boolean highPriority = true;
    @Builder.Default private boolean actionRequired = true;
}
