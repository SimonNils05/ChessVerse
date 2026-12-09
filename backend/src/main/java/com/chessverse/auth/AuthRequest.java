package com.chessverse.auth;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AuthRequest(
    @NotBlank @Size(min = 3, max = 30) String username,
    @NotBlank @Size(max = 32) String password
) {}
