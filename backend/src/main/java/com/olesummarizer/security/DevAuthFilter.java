package com.olesummarizer.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

/**
 * DEV PROFILE ONLY. Lets you call the API before OAuth/JWT exists (Phase 4).
 * Header X-Dev-User sets the user id (default "dev-user"); X-Dev-Admin: true adds ROLE_ADMIN.
 */
public class DevAuthFilter extends OncePerRequestFilter {
    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        String user = req.getHeader("X-Dev-User");
        if (user == null || user.isBlank()) user = "dev-user";
        var roles = new java.util.ArrayList<SimpleGrantedAuthority>();
        roles.add(new SimpleGrantedAuthority("ROLE_USER"));
        if ("true".equalsIgnoreCase(req.getHeader("X-Dev-Admin"))) roles.add(new SimpleGrantedAuthority("ROLE_ADMIN"));
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(user, null, roles));
        chain.doFilter(req, res);
    }
}
