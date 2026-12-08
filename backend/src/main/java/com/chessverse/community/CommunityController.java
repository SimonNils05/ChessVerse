package com.chessverse.community;

import com.chessverse.user.UserRepository;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import com.chessverse.user.AppUser;

@RestController
@RequestMapping("/api/posts")
@Transactional
public class CommunityController {
    private final CommunityPostRepository posts;
    private final UserRepository users;

    public CommunityController(CommunityPostRepository posts, UserRepository users) {
        this.posts = posts;
        this.users = users;
    }

    @GetMapping
    public List<PostResponse> feed(@AuthenticationPrincipal UserDetails principal) {
        var currentUser = principal == null ? null : users.findByUsername(principal.getUsername()).orElse(null);
        return posts.findTop50ByOrderByCreatedAtDesc().stream()
            .map(post -> toResponse(post, currentUser))
            .toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PostResponse create(
        @Valid @RequestBody CreatePostRequest request,
        @AuthenticationPrincipal UserDetails principal
    ) {
        var author = users.findByUsername(principal.getUsername())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Benutzer nicht gefunden."));
        return toResponse(posts.save(new CommunityPost(author, request.body().trim())), author);
    }

    @PostMapping("/{id}/like")
    public PostResponse toggleLike(
        @PathVariable Long id,
        @AuthenticationPrincipal UserDetails principal
    ) {
        var user = users.findByUsername(principal.getUsername())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Benutzer nicht gefunden."));
        var post = posts.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Beitrag nicht gefunden."));
        post.toggleLike(user);
        return toResponse(posts.save(post), user);
    }

    private PostResponse toResponse(CommunityPost post, AppUser currentUser) {
        return new PostResponse(
            post.getId(),
            post.getBody(),
            post.getCreatedAt(),
            post.getAuthor().getUsername(),
            post.getAuthor().getDisplayName(),
            post.getAuthor().getRating(),
            post.getLikedBy().size(),
            currentUser != null && post.getLikedBy().contains(currentUser)
        );
    }
}
