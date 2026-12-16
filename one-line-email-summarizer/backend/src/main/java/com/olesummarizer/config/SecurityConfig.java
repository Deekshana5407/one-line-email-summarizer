package com.olesummarizer.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.olesummarizer.dto.ApiError;
import com.olesummarizer.security.DevAuthFilter;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;
import org.springframework.http.MediaType;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.io.IOException;
import java.time.Instant;
import java.util.List;

/** Phase 3 baseline: stateless API, JSON 401/403, RBAC rules. Phase 4 adds the JWT filter + OAuth login. */
@Configuration
@EnableMethodSecurity
public class SecurityConfig {

    @Bean
    SecurityFilterChain filterChain(HttpSecurity http, Environment env, ObjectMapper om) throws Exception {
        boolean dev = env.acceptsProfiles(Profiles.of("dev"));
        http.csrf(AbstractHttpConfigurer::disable)
            .cors(Customizer.withDefaults())
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .exceptionHandling(e -> e
                .authenticationEntryPoint((req, res, ex) -> write(res, om, 401, "Unauthorized",
                        "Authentication required or session expired.", req.getRequestURI()))
                .accessDeniedHandler((req, res, ex) -> write(res, om, 403, "Forbidden",
                        "You do not have permission to perform this action.", req.getRequestURI())))
            .authorizeHttpRequests(a -> {
                a.requestMatchers("/actuator/health/**", "/actuator/info").permitAll();
                if (dev) a.requestMatchers("/swagger-ui/**", "/v3/api-docs/**").permitAll();
                a.requestMatchers("/api/admin/**").hasRole("ADMIN");
                a.requestMatchers("/api/**").authenticated();
                a.anyRequest().denyAll();
            });
        if (dev) http.addFilterBefore(new DevAuthFilter(), UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    @Bean
    CorsConfigurationSource corsConfigurationSource(@Value("${app.frontend-url}") String frontendUrl) {
        CorsConfiguration c = new CorsConfiguration();
        c.setAllowedOrigins(List.of(frontendUrl));
        c.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        c.setAllowedHeaders(List.of("Authorization", "Content-Type", "X-Dev-User", "X-Dev-Admin"));
        c.setMaxAge(3600L);
        UrlBasedCorsConfigurationSource src = new UrlBasedCorsConfigurationSource();
        src.registerCorsConfiguration("/api/**", c);
        return src;
    }

    private static void write(HttpServletResponse res, ObjectMapper om, int status, String error, String msg, String path)
            throws IOException {
        res.setStatus(status);
        res.setContentType(MediaType.APPLICATION_JSON_VALUE);
        om.writeValue(res.getOutputStream(), new ApiError(Instant.now(), status, error, msg, path, null));
    }
}
