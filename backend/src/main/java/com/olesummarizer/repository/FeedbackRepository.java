package com.olesummarizer.repository;

import com.olesummarizer.model.Feedback;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface FeedbackRepository extends MongoRepository<Feedback, String> {
    List<Feedback> findBySummaryIdAndUserId(String summaryId, String userId);
    long deleteByUserId(String userId);
}
