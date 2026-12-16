package com.olesummarizer.repository;

import com.olesummarizer.model.OAuthSession;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;

public interface OAuthSessionRepository extends MongoRepository<OAuthSession, String> {
    Optional<OAuthSession> findByRefreshTokenHash(String hash);
    long deleteByUserId(String userId);
}
