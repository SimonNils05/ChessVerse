package com.chessverse.game;

import com.chessverse.user.AppUser;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "played_games")
public class PlayedGame {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private AppUser user;

    @Column(nullable = false, length = 7)
    private String result;

    @Column(nullable = false, length = 20000)
    private String pgn;

    @Column(nullable = false, updatable = false)
    private Instant playedAt = Instant.now();

    protected PlayedGame() {}

    public PlayedGame(AppUser user, String result, String pgn) {
        this.user = user;
        this.result = result;
        this.pgn = pgn;
    }

    public Long getId() { return id; }
    public String getResult() { return result; }
    public String getPgn() { return pgn; }
    public Instant getPlayedAt() { return playedAt; }
}
