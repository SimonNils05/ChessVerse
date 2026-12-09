package com.chessverse.game;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record SavePlayedGameRequest(
    @NotBlank @Size(max = 20000) String pgn,
    @NotBlank @Pattern(regexp = "^(1-0|0-1|1/2-1/2)$") String result
) {}
