package com.chessverse.game;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/games")
public class GameController {
    private final StockfishService stockfish;

    public GameController(StockfishService stockfish) {
        this.stockfish = stockfish;
    }

    @PostMapping("/analyze")
    public AnalysisResponse analyze(@Valid @RequestBody AnalysisRequest request) {
        try {
            return new AnalysisResponse(stockfish.bestMove(request.fen()));
        } catch (IllegalStateException exception) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Schach-Engine gerade nicht verfügbar.");
        }
    }

    public record AnalysisRequest(
        @NotBlank
        @Size(max = 120)
        @Pattern(regexp = "^[prnbqkPRNBQK1-8/]+ [wb] (-|[KQkq]{1,4}) (-|[a-h][36]) [0-9]+ [0-9]+$")
        String fen
    ) {}
    public record AnalysisResponse(String bestMove) {}
}
