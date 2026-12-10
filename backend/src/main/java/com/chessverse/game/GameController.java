package com.chessverse.game;

import com.fasterxml.jackson.databind.JsonNode;
import com.chessverse.user.AppUser;
import com.chessverse.user.UserRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/games")
public class GameController {
    private final StockfishService stockfish;
    private final LichessOpeningExplorerService openingExplorer;
    private final PlayedGameRepository playedGames;
    private final SavedAnalysisRepository savedAnalyses;
    private final UserRepository users;

    public GameController(
        StockfishService stockfish,
        LichessOpeningExplorerService openingExplorer,
        PlayedGameRepository playedGames,
        SavedAnalysisRepository savedAnalyses,
        UserRepository users
    ) {
        this.stockfish = stockfish;
        this.openingExplorer = openingExplorer;
        this.playedGames = playedGames;
        this.savedAnalyses = savedAnalyses;
        this.users = users;
    }

    @PostMapping("/analyze")
    public AnalysisResponse analyze(@Valid @RequestBody AnalysisRequest request) {
        try {
            return new AnalysisResponse(stockfish.bestMove(request.fen()));
        } catch (IllegalStateException exception) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Schach-Engine gerade nicht verfügbar.");
        }
    }

    @GetMapping("/opening-explorer")
    public JsonNode openingExplorer(@RequestParam String fen) {
        return openingExplorer.getMoves(fen);
    }

    @GetMapping("/me")
    public List<PlayedGameResponse> myGames(@AuthenticationPrincipal UserDetails principal) {
        AppUser user = findUser(principal);
        return playedGames.findTop50ByUserOrderByPlayedAtDesc(user).stream()
            .map(PlayedGameResponse::from)
            .toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PlayedGameResponse savePlayedGame(
        @Valid @RequestBody SavePlayedGameRequest request,
        @AuthenticationPrincipal UserDetails principal
    ) {
        return PlayedGameResponse.from(playedGames.save(
            new PlayedGame(findUser(principal), request.result(), request.pgn())
        ));
    }

    @GetMapping("/analysis/me")
    @Transactional(readOnly = true)
    public SavedAnalysisResponse myAnalysis(@AuthenticationPrincipal UserDetails principal) {
        return savedAnalyses.findByUser(findUser(principal))
            .map(SavedAnalysisResponse::from)
            .orElseGet(() -> new SavedAnalysisResponse("", null));
    }

    @PutMapping("/analysis/me")
    @Transactional
    public SavedAnalysisResponse saveMyAnalysis(
        @Valid @RequestBody SaveAnalysisRequest request,
        @AuthenticationPrincipal UserDetails principal
    ) {
        AppUser user = findUser(principal);
        SavedAnalysis analysis = savedAnalyses.findByUser(user)
            .orElseGet(() -> new SavedAnalysis(user, request.pgn()));
        analysis.updatePgn(request.pgn());
        return SavedAnalysisResponse.from(savedAnalyses.save(analysis));
    }

    private AppUser findUser(UserDetails principal) {
        return users.findByUsername(principal.getUsername())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Benutzer nicht gefunden."));
    }

    public record AnalysisRequest(
        @NotBlank
        @Size(max = 120)
        @Pattern(regexp = "^[prnbqkPRNBQK1-8/]+ [wb] (-|[KQkq]{1,4}) (-|[a-h][36]) [0-9]+ [0-9]+$")
        String fen
    ) {}
    public record AnalysisResponse(String bestMove) {}
}
