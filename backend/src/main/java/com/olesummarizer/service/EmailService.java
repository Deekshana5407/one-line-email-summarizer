package com.olesummarizer.service;

import com.olesummarizer.dto.*;

import java.time.Instant;

public interface EmailService {
    PageResponse<EmailCardDto> listDigest(String userId, int page, int size, String sortBy);
    EmailDetailDto getDetail(String userId, String emailId);
    SummaryDto getSummary(String userId, String emailId);
    EmailCardDto toggleImportant(String userId, String emailId);
    EmailCardDto snooze(String userId, String emailId, Instant until);
    EmailCardDto unsnooze(String userId, String emailId);
}
