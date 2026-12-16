package com.olesummarizer.controller;

import com.olesummarizer.dto.SummaryDto;
import com.olesummarizer.security.CurrentUser;
import com.olesummarizer.service.EmailService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/summaries")
@RequiredArgsConstructor
public class SummaryController {
    private final EmailService emailService;

    @GetMapping("/{emailId}")
    public SummaryDto get(@PathVariable String emailId) {
        return emailService.getSummary(CurrentUser.id(), emailId);
    }
}
