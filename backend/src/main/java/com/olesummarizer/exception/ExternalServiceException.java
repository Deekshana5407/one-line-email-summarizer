package com.olesummarizer.exception;

/** Gmail/Graph/AI-service failures. Mapped to 502 with a friendly message. */
public class ExternalServiceException extends RuntimeException {
    public ExternalServiceException(String message, Throwable cause) { super(message, cause); }
    public ExternalServiceException(String message) { super(message); }
}
