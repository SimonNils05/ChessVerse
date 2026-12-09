package com.chessverse.game;

import com.chessverse.user.AppUser;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "saved_analyses")
public class SavedAnalysis {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private AppUser user;

    @Column(nullable = false, length = 20000)
    private String pgn;

    @Column(nullable = false)
    private Instant updatedAt = Instant.now();

    protected SavedAnalysis() {}

    public SavedAnalysis(AppUser user, String pgn) {
        this.user = user;
        this.pgn = pgn;
    }

    public String getPgn() { return pgn; }
    public Instant getUpdatedAt() { return updatedAt; }

    public void updatePgn(String pgn) {
        this.pgn = pgn;
        this.updatedAt = Instant.now();
    }
}
