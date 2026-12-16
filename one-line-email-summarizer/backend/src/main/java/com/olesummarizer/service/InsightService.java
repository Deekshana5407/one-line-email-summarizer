package com.olesummarizer.service;

import com.olesummarizer.dto.ActionItemDto;
import com.olesummarizer.dto.DeadlineDto;

import java.util.List;

public interface InsightService {
    List<DeadlineDto> upcomingDeadlines(String userId, int limit);
    List<ActionItemDto> actionItems(String userId, int limit);
}
