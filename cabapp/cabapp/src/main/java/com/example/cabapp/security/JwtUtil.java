// backend/src/main/java/com/example/cabapp/security/JwtUtil.java
package com.example.cabapp.security;
import java.security.Key;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;

import org.springframework.stereotype.Component;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;

@Component
public class JwtUtil {
    private final Key key = Keys.hmacShaKeyFor("change_this_secret_to_a_long_random_string_please".getBytes());
    public String generateToken(String subject){
        Instant now = Instant.now();
        return Jwts.builder()
                .setSubject(subject)
                .setIssuedAt(Date.from(now))
                .setExpiration(Date.from(now.plus(7, ChronoUnit.DAYS)))
                .signWith(key)
                .compact();
    }
    public String validateAndGetSubject(String token){
        try {
            return Jwts.parserBuilder().setSigningKey(key).build()
                       .parseClaimsJws(token).getBody().getSubject();
        } catch (JwtException e) { return null; }
    }
}
