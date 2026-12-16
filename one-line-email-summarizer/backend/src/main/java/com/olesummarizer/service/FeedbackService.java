package com.olesummarizer.service;

import com.olesummarizer.dto.FeedbackRequest;
import com.olesummarizer.dto.FeedbackResponse;

public interface FeedbackService {
    FeedbackResponse submit(String userId, FeedbackRequest request);
}
