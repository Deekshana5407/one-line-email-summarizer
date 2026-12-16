package com.olesummarizer.repository;

import com.olesummarizer.model.EmailAccount;
import com.olesummarizer.model.enums.Provider;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
import java.util.Optional;

public interface EmailAccountRepository extends MongoRepository<EmailAccount, String> {
    List<EmailAccount> findByUserId(String userId);
    Optional<EmailAccount> findByIdAndUserId(String id, String userId);
    Optional<EmailAccount> findByUserIdAndProviderAndAccountEmail(String userId, Provider provider, String accountEmail);
    List<EmailAccount> findByConnectedTrue();
}
