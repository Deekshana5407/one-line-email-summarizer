package com.olesummarizer.controller;

import com.olesummarizer.dto.*;
import com.olesummarizer.security.CurrentUser;
import com.olesummarizer.service.EmailService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/emails")
@RequiredArgsConstructor
public class EmailController {
    private final EmailService emailService;

    @GetMapping
    public PageResponse<EmailCardDto> list(@RequestParam(defaultValue = "0") int page,
                                           @RequestParam(defaultValue = "20") int size,
                                           @RequestParam(defaultValue = "priority") String sort) {
        return emailService.listDigest(CurrentUser.id(), page, size, sort);
    }

    @GetMapping("/{id}")
    public EmailDetailDto detail(@PathVariable String id) {
        return emailService.getDetail(CurrentUser.id(), id);
    }

    @PostMapping("/{id}/important")
    public EmailCardDto toggleImportant(@PathVariable String id) {
        return emailService.toggleImportant(CurrentUser.id(), id);
    }

    @PostMapping("/{id}/snooze")
    public EmailCardDto snooze(@PathVariable String id, @Valid @RequestBody SnoozeRequest body) {
        return emailService.snooze(CurrentUser.id(), id, body.until());
    }

    @DeleteMapping("/{id}/snooze")
    public EmailCardDto unsnooze(@PathVariable String id) {
        return emailService.unsnooze(CurrentUser.id(), id);
    }
}
