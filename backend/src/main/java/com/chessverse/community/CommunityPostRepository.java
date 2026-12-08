package com.chessverse.community;

import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CommunityPostRepository extends JpaRepository<CommunityPost, Long> {
    @EntityGraph(attributePaths = {"author", "likedBy"})
    List<CommunityPost> findTop50ByOrderByCreatedAtDesc();
}
