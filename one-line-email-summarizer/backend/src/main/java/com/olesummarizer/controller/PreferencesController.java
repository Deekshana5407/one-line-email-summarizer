package com.olesummarizer.controller;

import com.olesummarizer.dto.PreferencesDto;
import com.olesummarizer.dto.UpdatePreferencesRequest;
import com.olesummarizer.security.CurrentUser;
import com.olesummarizer.service.PreferencesService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/preferences")
@RequiredArgsConstructor
public class PreferencesController {
    private final PreferencesService preferencesService;

    @GetMapping
    public PreferencesDto get() {
        return preferencesService.get(CurrentUser.id());
    }

    @PutMapping
    public PreferencesDto update(@Valid @RequestBody UpdatePreferencesRequest request) {
        return preferencesService.update(CurrentUser.id(), request);
    }
}
