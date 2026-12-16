package com.olesummarizer.service.impl;

import com.olesummarizer.dto.ActionItemDto;
import com.olesummarizer.dto.DeadlineDto;
import com.olesummarizer.repository.SummaryRepository;
import com.olesummarizer.service.InsightService;
import com.olesummarizer.util.DtoMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class InsightServiceImpl implements InsightService {
    private static final int MAX = 100;
    private final SummaryRepository summaries;

    @Override
    public List<DeadlineDto> upcomingDeadlines(String userId, int limit) {
        Instant now = Instant.now();
        var page = PageRequest.of(0, clamp(limit), Sort.by(Sort.Direction.ASC, "deadline"));
        return summaries.findByUserIdAndDeadlineGreaterThanEqual(userId, now, page).stream()
                .map(s -> DtoMapper.toDeadline(s, now)).toList();
    }

    @Override
    public List<ActionItemDto> actionItems(String userId, int limit) {
        var page = PageRequest.of(0, clamp(limit), Sort.by(Sort.Direction.DESC, "priorityScore"));
        return summaries.findWithActionItems(userId, page).stream()
                .flatMap(s -> DtoMapper.toActions(s).stream()).toList();
    }

    private static int clamp(int n) { return Math.min(Math.max(n, 1), MAX); }
}
