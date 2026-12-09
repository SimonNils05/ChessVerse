package com.chessverse.game;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record SaveAnalysisRequest(
    @NotNull @Size(max = 20000) String pgn
) {}
