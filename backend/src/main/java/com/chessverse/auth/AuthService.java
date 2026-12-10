package com.chessverse.auth;

import com.chessverse.user.AppUser;
import com.chessverse.user.UserRepository;
import java.util.Locale;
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
    private final AuthenticationManager authenticationManager;
    private final UserDetailsService userDetailsService;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;

    public AuthService(
        UserRepository users,
        AuthenticationManager authenticationManager,
        UserDetailsService userDetailsService,
        JwtService jwtService,
        PasswordEncoder passwordEncoder
    ) {
        this.users = users;
        this.authenticationManager = authenticationManager;
        this.userDetailsService = userDetailsService;
        this.jwtService = jwtService;
        this.passwordEncoder = passwordEncoder;
    }

    public AuthResponse login(AuthRequest request) {
        String username = request.username().trim();
        authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(username, request.password())
        );
        return createResponse(username);
    }

    public AuthResponse register(RegisterRequest request) {
        String username = request.username().trim();
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        if (username.length() < 3 || username.length() > 30) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Der Benutzername muss 3 bis 30 Zeichen lang sein.");
        }
        if (users.existsByUsername(username)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Dieser Benutzername ist bereits vergeben.");
        }
        if (users.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Für diese E-Mail-Adresse existiert bereits ein Konto.");
        }

        users.save(new AppUser(username, email, username, passwordEncoder.encode(request.password())));
        return createResponse(username);
    }

    private AuthResponse createResponse(String username) {
        UserDetails details = userDetailsService.loadUserByUsername(username);
        AppUser user = users.findByUsername(username)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Benutzer nicht gefunden."));
        return new AuthResponse(jwtService.generateToken(details), user.getUsername(), user.getDisplayName(), user.getRating());
    }
}
