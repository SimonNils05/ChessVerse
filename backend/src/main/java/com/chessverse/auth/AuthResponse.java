package com.chessverse.auth;

public record AuthResponse(String token, String username, String displayName, int rating) {}
