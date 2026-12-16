package com.olesummarizer.service.impl;

import com.olesummarizer.dto.NotificationPrefsDto;
import com.olesummarizer.dto.PreferencesDto;
import com.olesummarizer.dto.UpdatePreferencesRequest;
import com.olesummarizer.model.Preferences;
import com.olesummarizer.model.embedded.NotificationPrefs;
import com.olesummarizer.repository.PreferencesRepository;
import com.olesummarizer.service.PreferencesService;
import com.olesummarizer.util.DtoMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PreferencesServiceImpl implements PreferencesService {
    private final PreferencesRepository repo;

    @Override
    public PreferencesDto get(String userId) {
        return DtoMapper.toPrefs(getOrCreate(userId));
    }

    @Override
    public PreferencesDto update(String userId, UpdatePreferencesRequest r) {
        Preferences p = getOrCreate(userId);
        if (r.defaultSummaryMode() != null) p.setDefaultSummaryMode(r.defaultSummaryMode());
        if (r.vipSenders() != null) p.setVipSenders(normalise(r.vipSenders()));
        if (r.importantDomains() != null) p.setImportantDomains(normalise(r.importantDomains()));
        if (r.mutedSenders() != null) p.setMutedSenders(normalise(r.mutedSenders()));
        if (r.preferredLanguage() != null) p.setPreferredLanguage(r.preferredLanguage());
        if (r.notifications() != null) {
            NotificationPrefsDto n = r.notifications();
            p.setNotifications(new NotificationPrefs(n.urgentEmail(), n.upcomingDeadline(), n.highPriority(), n.actionRequired()));
        }
        p.setUpdatedAt(Instant.now());
        return DtoMapper.toPrefs(repo.save(p));
    }

    private Preferences getOrCreate(String userId) {
        return repo.findByUserId(userId).orElseGet(() -> repo.save(
                Preferences.builder().userId(userId).updatedAt(Instant.now()).build()));
    }

    private static Set<String> normalise(Set<String> in) {
        return in.stream().map(s -> s.trim().toLowerCase()).filter(s -> !s.isEmpty()).collect(Collectors.toSet());
    }
}
