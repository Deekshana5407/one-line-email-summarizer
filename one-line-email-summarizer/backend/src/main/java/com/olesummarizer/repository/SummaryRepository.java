package com.olesummarizer.repository;

import com.olesummarizer.model.Summary;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface SummaryRepository extends MongoRepository<Summary, String> {
    Optional<Summary> findByEmailIdAndUserId(String emailId, String userId);
    Optional<Summary> findByIdAndUserId(String id, String userId);

    /** Digest list: hides emails that are currently snoozed. */
    @Query("{ 'userId': ?0, $or: [ { 'snoozedUntil': null }, { 'snoozedUntil': { $lte: ?1 } } ] }")
    Page<Summary> findVisible(String userId, Instant now, Pageable pageable);

    List<Summary> findByUserIdAndDeadlineGreaterThanEqual(String userId, Instant from, Pageable pageable);

    @Query("{ 'userId': ?0, 'actionItems.0': { $exists: true } }")
    List<Summary> findWithActionItems(String userId, Pageable pageable);

    long countByUserId(String userId);
    long deleteByUserId(String userId);
}
