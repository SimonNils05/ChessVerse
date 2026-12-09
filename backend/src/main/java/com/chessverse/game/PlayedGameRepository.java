package com.chessverse.game;

import com.chessverse.user.AppUser;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PlayedGameRepository extends JpaRepository<PlayedGame, Long> {
    List<PlayedGame> findTop50ByUserOrderByPlayedAtDesc(AppUser user);
}
