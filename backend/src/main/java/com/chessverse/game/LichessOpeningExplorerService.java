package com.chessverse.game;

import com.fasterxml.jackson.databind.JsonNode;
import java.util.regex.Pattern;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

@Service
public class LichessOpeningExplorerService {
    private static final Pattern FEN_PATTERN = Pattern.compile(
        "^[prnbqkPRNBQK1-8/]+ [wb] (-|[KQkq]{1,4}) (-|[a-h][36]) [0-9]+ [0-9]+$"
    );

    private final RestClient restClient;
    private final String apiToken;

    public LichessOpeningExplorerService(@Value("${lichess.api-token:}") String apiToken) {
        this.restClient = RestClient.builder().baseUrl("https://explorer.lichess.ovh").build();
        this.apiToken = apiToken;
    }

    public JsonNode getMoves(String fen) {
        if (fen == null || fen.length() > 120 || !FEN_PATTERN.matcher(fen).matches()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ungültige Schachstellung.");
        }
        if (apiToken.isBlank()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Lichess Opening Explorer ist nicht konfiguriert.");
        }

        try {
            JsonNode response = restClient.get()
                .uri(uriBuilder -> uriBuilder.path("/lichess")
                    .queryParam("variant", "standard")
                    .queryParam("speeds[]", "blitz", "rapid", "classical")
                    .queryParam("ratings[]", "1600", "1800", "2000", "2200", "2500")
                    .queryParam("fen", fen)
                    .build())
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + apiToken)
                .retrieve()
                .body(JsonNode.class);
            if (response == null) {
                throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Lichess hat keine Daten zurückgegeben.");
            }
            return response;
        } catch (RestClientException exception) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Lichess Opening Explorer ist nicht erreichbar.");
        }
    }
}
