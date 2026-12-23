package com.svmart.auth.security;

import com.svmart.auth.repository.UserRepository;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final UserRepository userRepository;

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {
        String header = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (header == null || !header.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

        String token = header.substring(7);
        try {
            Claims claims = jwtService.parseAndValidate(token);

            Number uidClaim = claims.get("uid", Number.class);
            if (uidClaim == null) {
                uidClaim = claims.get("uId", Number.class);
            }
            Number verClaim = claims.get("ver", Number.class);

            if (uidClaim == null || verClaim == null) {
                SecurityContextHolder.clearContext();
                filterChain.doFilter(request, response);
                return;
            }

            Long userId = uidClaim.longValue();
            int tokenVersion = verClaim.intValue();

            var status = userRepository.findTokenCheckByUserId(userId).orElse(null);
            if (status == null || !status.isActive() || status.getTokenVersion() != tokenVersion) {
                SecurityContextHolder.clearContext();
                filterChain.doFilter(request, response);
                return;
            }

            var authorities = new ArrayList<SimpleGrantedAuthority>();
            extractList(claims.get("roles")).forEach(r -> authorities.add(new SimpleGrantedAuthority("ROLE_" + r)));
            extractList(claims.get("perms")).forEach(p -> authorities.add(new SimpleGrantedAuthority(p)));

            var principal = new AuthenticatedUser(
                    userId,
                    UUID.fromString(claims.getSubject()),
                    claims.get("uname", String.class)
            );

            var auth = new UsernamePasswordAuthenticationToken(principal, null, authorities);
            SecurityContextHolder.getContext().setAuthentication(auth);
        } catch (JwtException | IllegalArgumentException | NullPointerException ignored) {
            SecurityContextHolder.clearContext();
        }

        filterChain.doFilter(request, response);
    }

    private Collection<String> extractList(Object claim) {
        if (claim instanceof Collection<?> col) {
            return col.stream().map(Object::toString).toList();
        }
        return List.of();
    }
}
