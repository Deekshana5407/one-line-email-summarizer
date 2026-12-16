package com.olesummarizer.repository;

import com.olesummarizer.model.Preferences;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;

public interface PreferencesRepository extends MongoRepository<Preferences, String> {
    Optional<Preferences> findByUserId(String userId);
}
