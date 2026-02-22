// backend/src/main/java/com/example/cabapp/security/JwtAuthFilter.java
package com.example.cabapp.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.http.*;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.stereotype.Component;
import java.io.IOException;
import java.util.List;

@Component
public class JwtAuthFilter extends OncePerRequestFilter{
    private final JwtUtil jwtUtil;
    public JwtAuthFilter(JwtUtil jwtUtil){ this.jwtUtil = jwtUtil; }

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws IOException, jakarta.servlet.ServletException {
        String h = req.getHeader("Authorization");
        if(h != null && h.startsWith("Bearer ")){
            String token = h.substring(7);
            String sub = jwtUtil.validateAndGetSubject(token);
            if(sub != null){
                // subject is email, determine role from request path or context
                String role = "USER"; // default
                if(req.getRequestURI().contains("/driver/") && (sub.equals("driver") || sub.contains("@"))) {
                    role = "DRIVER";
                }
                if(req.getRequestURI().contains("/admin/")) {
                    role = "ADMIN";
                }
                UsernamePasswordAuthenticationToken auth =
                    new UsernamePasswordAuthenticationToken(sub, null, List.of(new SimpleGrantedAuthority(role)));
                SecurityContextHolder.getContext().setAuthentication(auth);
            }
        }
        chain.doFilter(req, res);
    }
}
