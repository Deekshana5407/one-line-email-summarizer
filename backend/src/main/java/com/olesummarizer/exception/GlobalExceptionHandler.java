package com.olesummarizer.exception;

import com.olesummarizer.dto.ApiError;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.ConstraintViolationException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataAccessException;
import org.springframework.http.*;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.ServletWebRequest;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

import java.time.Instant;
import java.util.Map;
import java.util.stream.Collectors;

/** One place that turns every failure into a clean JSON ApiError. Internals are logged, never returned. */
@RestControllerAdvice
@Slf4j
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

    private static ResponseEntity<ApiError> body(HttpStatus st, String msg, String path, Map<String, String> fields) {
        return ResponseEntity.status(st).body(new ApiError(Instant.now(), st.value(), st.getReasonPhrase(), msg, path, fields));
    }

    private static String path(WebRequest r) {
        return r instanceof ServletWebRequest s ? s.getRequest().getRequestURI() : "";
    }

    // ---- our exceptions ----
    @ExceptionHandler(ResourceNotFoundException.class)
    ResponseEntity<ApiError> notFound(ResourceNotFoundException ex, HttpServletRequest req) {
        return body(HttpStatus.NOT_FOUND, ex.getMessage(), req.getRequestURI(), null);
    }

    @ExceptionHandler(BadRequestException.class)
    ResponseEntity<ApiError> badRequest(BadRequestException ex, HttpServletRequest req) {
        return body(HttpStatus.BAD_REQUEST, ex.getMessage(), req.getRequestURI(), null);
    }

    @ExceptionHandler(ConstraintViolationException.class)
    ResponseEntity<ApiError> constraint(ConstraintViolationException ex, HttpServletRequest req) {
        return body(HttpStatus.BAD_REQUEST, "Validation failed.", req.getRequestURI(),
                ex.getConstraintViolations().stream().collect(Collectors.toMap(
                        v -> v.getPropertyPath().toString(), v -> v.getMessage(), (a, b) -> a)));
    }

    @ExceptionHandler(AccessDeniedException.class)
    ResponseEntity<ApiError> denied(AccessDeniedException ex, HttpServletRequest req) {
        return body(HttpStatus.FORBIDDEN, "You do not have permission to perform this action.", req.getRequestURI(), null);
    }

    @ExceptionHandler(ExternalServiceException.class)
    ResponseEntity<ApiError> external(ExternalServiceException ex, HttpServletRequest req) {
        log.warn("External service failure on {}: {}", req.getRequestURI(), ex.getMessage());
        return body(HttpStatus.BAD_GATEWAY, "An external service (email provider or AI) is temporarily unavailable. Please try again shortly.", req.getRequestURI(), null);
    }

    @ExceptionHandler(DataAccessException.class)
    ResponseEntity<ApiError> database(DataAccessException ex, HttpServletRequest req) {
        log.error("Database failure on {}", req.getRequestURI(), ex);
        return body(HttpStatus.SERVICE_UNAVAILABLE, "The database is temporarily unavailable. Please try again shortly.", req.getRequestURI(), null);
    }

    @ExceptionHandler(Exception.class)
    ResponseEntity<ApiError> fallback(Exception ex, HttpServletRequest req) {
        log.error("Unhandled error on {}", req.getRequestURI(), ex);
        return body(HttpStatus.INTERNAL_SERVER_ERROR, "Something went wrong on our side. Please try again.", req.getRequestURI(), null);
    }

    // ---- Spring MVC's own exceptions ----
    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(MethodArgumentNotValidException ex, HttpHeaders headers,
                                                                  HttpStatusCode status, WebRequest request) {
        Map<String, String> fields = ex.getBindingResult().getFieldErrors().stream().collect(Collectors.toMap(
                FieldError::getField, fe -> fe.getDefaultMessage() == null ? "invalid" : fe.getDefaultMessage(), (a, b) -> a));
        ApiError err = new ApiError(Instant.now(), 400, "Bad Request", "Validation failed.", path(request), fields);
        return ResponseEntity.badRequest().body(err);
    }

    @Override
    protected ResponseEntity<Object> handleExceptionInternal(Exception ex, Object ignored, HttpHeaders headers,
                                                             HttpStatusCode status, WebRequest request) {
        int code = status.value();
        String msg = switch (code) {
            case 400 -> "The request body or parameters are invalid.";
            case 404 -> "Resource not found.";
            case 405 -> "This HTTP method is not supported for this endpoint.";
            case 415 -> "Unsupported content type.";
            default -> "The request could not be completed.";
        };
        HttpStatus hs = HttpStatus.resolve(code);
        ApiError err = new ApiError(Instant.now(), code, hs == null ? "Error" : hs.getReasonPhrase(), msg, path(request), null);
        return ResponseEntity.status(status).headers(headers).body(err);
    }
}
