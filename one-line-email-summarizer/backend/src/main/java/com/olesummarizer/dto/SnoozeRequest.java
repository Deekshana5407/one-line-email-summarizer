package com.olesummarizer.dto;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotNull;
import java.time.Instant;

public record SnoozeRequest(@NotNull(message = "until is required") @Future(message = "until must be in the future") Instant until) {}
