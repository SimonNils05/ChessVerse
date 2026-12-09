package com.chessverse.game;

import com.chessverse.user.AppUser;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SavedAnalysisRepository extends JpaRepository<SavedAnalysis, Long> {
    Optional<SavedAnalysis> findByUser(AppUser user);
}
