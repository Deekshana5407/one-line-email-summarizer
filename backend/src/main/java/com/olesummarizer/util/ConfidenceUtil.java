package com.olesummarizer.util;

import com.olesummarizer.model.enums.ConfidenceLevel;

public final class ConfidenceUtil {
    public static final double REVIEW_THRESHOLD = 0.55;
    public static final double HIGH_THRESHOLD = 0.80;
    private ConfidenceUtil() {}

    public static ConfidenceLevel levelOf(double score) {
        if (score >= HIGH_THRESHOLD) return ConfidenceLevel.HIGH;
        if (score >= REVIEW_THRESHOLD) return ConfidenceLevel.MEDIUM;
        return ConfidenceLevel.NEEDS_REVIEW;
    }
}
