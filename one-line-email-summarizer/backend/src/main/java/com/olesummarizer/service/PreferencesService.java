package com.olesummarizer.service;

import com.olesummarizer.dto.PreferencesDto;
import com.olesummarizer.dto.UpdatePreferencesRequest;

public interface PreferencesService {
    PreferencesDto get(String userId);
    PreferencesDto update(String userId, UpdatePreferencesRequest request);
}
