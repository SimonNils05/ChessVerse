package com.chessverse.community;

import java.time.Instant;

public record PostResponse(
    Long id,
    String body,
    Instant createdAt,
    String username,
    String displayName,
    int rating,
    int likes,
    boolean likedByMe
) {}
