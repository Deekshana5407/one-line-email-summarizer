package com.olesummarizer.repository;

import com.olesummarizer.model.EngagementLog;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.time.Instant;
import java.util.List;

public interface EngagementLogRepository extends MongoRepository<EngagementLog, String> {
    List<EngagementLog> findByUserIdAndTimestampAfter(String userId, Instant after);
}
