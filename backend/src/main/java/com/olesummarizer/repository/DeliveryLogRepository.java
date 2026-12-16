package com.olesummarizer.repository;

import com.olesummarizer.model.DeliveryLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface DeliveryLogRepository extends MongoRepository<DeliveryLog, String> {
    Page<DeliveryLog> findByUserIdOrderByDeliveredAtDesc(String userId, Pageable pageable);
}
