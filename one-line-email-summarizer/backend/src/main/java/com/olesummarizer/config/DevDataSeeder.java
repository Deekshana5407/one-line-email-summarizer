package com.olesummarizer.config;

import com.olesummarizer.model.Email;
import com.olesummarizer.model.Summary;
import com.olesummarizer.model.embedded.PriorityReason;
import com.olesummarizer.model.embedded.SecurityIndicator;
import com.olesummarizer.model.embedded.SenderInfo;
import com.olesummarizer.model.enums.*;
import com.olesummarizer.repository.EmailRepository;
import com.olesummarizer.repository.SummaryRepository;
import com.olesummarizer.util.ConfidenceUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

/** DEV ONLY: sample data so the API can be exercised before Gmail sync + AI service exist. Idempotent. */
@Component
@Profile("dev")
@RequiredArgsConstructor
@Slf4j
public class DevDataSeeder implements CommandLineRunner {
    private static final String USER = "dev-user";
    private final EmailRepository emails;
    private final SummaryRepository summaries;

    @Override
    public void run(String... args) {
        Instant now = Instant.now();
        seed("dev-email-1", "Prof. Ramesh", "ramesh@college.edu", "Software Engineering project review rescheduled",
                "Students are informed that the Software Engineering project review scheduled for September 25 has been moved to September 27 at 10 AM. All teams must submit the SRS before attending.",
                "Software Engineering project review is rescheduled to September 27 at 10 AM, with SRS submission required.",
                EmailCategory.URGENT, 94, 0.91, List.of("Software Engineering", "Project Review", "SRS"),
                now.minus(2, ChronoUnit.HOURS), now.plus(3, ChronoUnit.DAYS), "September 27, 10 AM",
                List.of("Submit the SRS before the review"), Sentiment.NEUTRAL,
                List.of(new PriorityReason("VIP Sender", 25), new PriorityReason("Deadline detected", 30),
                        new PriorityReason("Urgent keyword", 20), new PriorityReason("Action required", 19)), false);
        seed("dev-email-2", "Placement Cell", "placement@college.edu", "Infosys campus drive registration",
                "Registration for the Infosys campus drive closes on Friday. Complete registration on the portal and upload your resume.",
                "Infosys campus drive registration closes Friday; complete registration and upload your resume.",
                EmailCategory.IMPORTANT, 78, 0.73, List.of("Infosys", "Campus Drive", "Registration"),
                now.minus(5, ChronoUnit.HOURS), now.plus(1, ChronoUnit.DAYS), "Friday",
                List.of("Complete registration on the portal", "Upload your resume"), Sentiment.POSITIVE,
                List.of(new PriorityReason("Important domain", 20), new PriorityReason("Deadline detected", 28),
                        new PriorityReason("Action required", 15)), false);
        seed("dev-email-3", "ShopNow", "offers@shopnow-deals.xyz", "Mega SALE: 70% off today only!",
                "Huge discount on all items. Click http://bit.ly/x9 to claim. Unsubscribe anytime.",
                "ShopNow advertises a 70% discount sale today only.",
                EmailCategory.PROMOTIONAL, 12, 0.48, List.of("Sale", "Discount"),
                now.minus(1, ChronoUnit.DAYS), null, null, List.of(), Sentiment.POSITIVE,
                List.of(new PriorityReason("Promotional keywords", -10)), true);
        seed("dev-email-4", "Project Guide", "guide@college.edu", "Weekly progress update",
                "Thanks for the update. Please share the revised class diagram when ready.",
                "Guide asks for the revised class diagram when ready.",
                EmailCategory.GENERAL, 35, 0.86, List.of("Class Diagram", "Progress"),
                now.minus(3, ChronoUnit.DAYS), null, null, List.of("Share the revised class diagram"), Sentiment.NEUTRAL,
                List.of(new PriorityReason("VIP Sender", 25), new PriorityReason("Action required", 10)), false);
        log.warn("DEV PROFILE ACTIVE: seeded sample data for user '{}'. Do not use this profile in production.", USER);
    }

    private void seed(String id, String name, String addr, String subject, String body, String oneLine,
                      EmailCategory cat, int priority, double conf, List<String> kw, Instant received,
                      Instant deadline, String deadlineText, List<String> actions, Sentiment sentiment,
                      List<PriorityReason> reasons, boolean risky) {
        Instant now = Instant.now();
        String domain = addr.substring(addr.indexOf('@') + 1);
        List<SecurityIndicator> sec = risky
                ? List.of(new SecurityIndicator("URL_SHORTENER", "Link uses a URL shortener (bit.ly)", "MEDIUM"),
                          new SecurityIndicator("UNKNOWN_SENDER", "Sender domain not seen before", "LOW"))
                : List.of();
        emails.save(Email.builder().id(id).userId(USER).accountId("dev-account").provider(Provider.GOOGLE)
                .providerMessageId("msg-" + id).threadId("thread-" + id)
                .sender(SenderInfo.builder().name(name).address(addr).domain(domain).build())
                .subject(subject).receivedAt(received).cleanedBody(body).language("en")
                .securityIndicators(sec).processingStatus(conf < ConfidenceUtil.REVIEW_THRESHOLD ? ProcessingStatus.NEEDS_REVIEW : ProcessingStatus.COMPLETED)
                .createdAt(now).expireAt(now.plus(30, ChronoUnit.DAYS)).build());
        summaries.findByEmailIdAndUserId(id, USER).ifPresent(s -> summaries.deleteById(s.getId()));
        summaries.save(Summary.builder().emailId(id).userId(USER).subject(subject).senderName(name).senderAddress(addr)
                .receivedAt(received).oneLineSummary(oneLine).keywords(kw).category(cat).priorityScore(priority)
                .attentionScore(Math.min(100, priority + (deadline != null ? 5 : 0))).priorityReasons(reasons)
                .confidenceScore(conf).confidenceLevel(ConfidenceUtil.levelOf(conf))
                .needsReview(conf < ConfidenceUtil.REVIEW_THRESHOLD).sentiment(sentiment)
                .deadline(deadline).deadlineText(deadlineText).actionItems(actions)
                .followUpRequired(!actions.isEmpty()).modelName("sshleifer/distilbart-cnn-12-6").modelVersion("seed-0.0")
                .generatedAt(now).status(conf < ConfidenceUtil.REVIEW_THRESHOLD ? ProcessingStatus.NEEDS_REVIEW : ProcessingStatus.COMPLETED)
                .potentialSecurityRisk(risky).build());
    }
}
