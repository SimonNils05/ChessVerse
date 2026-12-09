package com.chessverse.auth;

import com.chessverse.user.AppUser;
import com.chessverse.user.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {
    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final UserDetailsService userDetailsService;
    private final JwtService jwtService;

    public AuthService(
        UserRepository users,
        PasswordEncoder passwordEncoder,
        AuthenticationManager authenticationManager,
        UserDetailsService userDetailsService,
        JwtService jwtService
    ) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.userDetailsService = userDetailsService;
        this.jwtService = jwtService;
    }

    public AuthResponse register(AuthRequest request) {
        String username = request.username().trim();
        String email = request.email() == null ? null : request.email().trim().toLowerCase();
        if (request.email() == null || request.email().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "E-Mail-Adresse fehlt.");
        }
        if (request.displayName() == null || request.displayName().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Anzeigename fehlt.");
        }
        if (users.existsByUsername(username)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Benutzername ist bereits vergeben.");
        }
        if (users.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "E-Mail-Adresse ist bereits registriert.");
        }
        users.save(new AppUser(
            username,
            email,
            request.displayName().trim(),
            passwordEncoder.encode(request.password())
        ));
        return createResponse(username);
    }

    public AuthResponse login(AuthRequest request) {
        String username = request.username().trim();
        authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(username, request.password())
        );
        return createResponse(username);
    }

    private AuthResponse createResponse(String username) {
        UserDetails details = userDetailsService.loadUserByUsername(username);
        AppUser user = users.findByUsername(username)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Benutzer nicht gefunden."));
        return new AuthResponse(jwtService.generateToken(details), user.getUsername(), user.getDisplayName(), user.getRating());
    }
}
