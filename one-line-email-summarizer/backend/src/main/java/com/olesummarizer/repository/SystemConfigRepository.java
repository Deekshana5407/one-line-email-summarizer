package com.olesummarizer.repository;

import com.olesummarizer.model.SystemConfig;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;

public interface SystemConfigRepository extends MongoRepository<SystemConfig, String> {
    Optional<SystemConfig> findByKey(String key);
}
