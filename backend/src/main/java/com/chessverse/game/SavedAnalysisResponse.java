package com.chessverse.game;

import java.time.Instant;

public record SavedAnalysisResponse(String pgn, Instant updatedAt) {
    public static SavedAnalysisResponse from(SavedAnalysis analysis) {
        return new SavedAnalysisResponse(analysis.getPgn(), analysis.getUpdatedAt());
    }
}
