package com.chessverse.game;

import java.time.Instant;

public record PlayedGameResponse(Long id, String result, String pgn, Instant playedAt) {
    public static PlayedGameResponse from(PlayedGame game) {
        return new PlayedGameResponse(game.getId(), game.getResult(), game.getPgn(), game.getPlayedAt());
    }
}
