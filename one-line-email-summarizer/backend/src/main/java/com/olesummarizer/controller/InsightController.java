package com.olesummarizer.controller;

import com.olesummarizer.dto.ActionItemDto;
import com.olesummarizer.dto.DeadlineDto;
import com.olesummarizer.security.CurrentUser;
import com.olesummarizer.service.InsightService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class InsightController {
    private final InsightService insightService;

    @GetMapping("/deadlines")
    public List<DeadlineDto> deadlines(@RequestParam(defaultValue = "50") int limit) {
        return insightService.upcomingDeadlines(CurrentUser.id(), limit);
    }

    @GetMapping("/actions")
    public List<ActionItemDto> actions(@RequestParam(defaultValue = "50") int limit) {
        return insightService.actionItems(CurrentUser.id(), limit);
    }
}
