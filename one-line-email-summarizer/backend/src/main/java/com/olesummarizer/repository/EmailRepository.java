package com.olesummarizer.repository;

import com.olesummarizer.model.Email;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
import java.util.Optional;

public interface EmailRepository extends MongoRepository<Email, String> {
    Optional<Email> findByIdAndUserId(String id, String userId);
    boolean existsByUserIdAndAccountIdAndProviderMessageId(String userId, String accountId, String providerMessageId);
    List<Email> findByUserIdAndThreadId(String userId, String threadId);
    long countByUserId(String userId);
    long deleteByUserId(String userId);
}
