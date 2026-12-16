package com.olesummarizer.controller;

import com.olesummarizer.dto.FeedbackRequest;
import com.olesummarizer.dto.FeedbackResponse;
import com.olesummarizer.security.CurrentUser;
import com.olesummarizer.service.FeedbackService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/feedback")
@RequiredArgsConstructor
public class FeedbackController {
    private final FeedbackService feedbackService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public FeedbackResponse submit(@Valid @RequestBody FeedbackRequest request) {
        return feedbackService.submit(CurrentUser.id(), request);
    }
}
