package com.chessverse.game;

import java.io.BufferedReader;
import java.io.BufferedWriter;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.OutputStreamWriter;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class StockfishService {
    private final String executable;

    public StockfishService(@Value("${stockfish.executable}") String executable) {
        this.executable = executable;
    }

    public String bestMove(String fen) {
        Process process;
        try {
            process = new ProcessBuilder(executable).redirectErrorStream(true).start();
        } catch (IOException exception) {
            throw new IllegalStateException("Stockfish konnte nicht gestartet werden.", exception);
        }

        CompletableFuture<String> result = CompletableFuture.supplyAsync(() -> readBestMove(process));
        try (BufferedWriter writer = new BufferedWriter(new OutputStreamWriter(process.getOutputStream(), StandardCharsets.UTF_8))) {
            writer.write("uci\n");
            writer.write("isready\n");
            writer.write("position fen " + fen + "\n");
            writer.write("go depth 12\n");
            writer.flush();
            return result.get(15, TimeUnit.SECONDS);
        } catch (IOException exception) {
            throw new IllegalStateException("Kommunikation mit Stockfish fehlgeschlagen.", exception);
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Stockfish-Analyse wurde unterbrochen.", exception);
        } catch (ExecutionException exception) {
            throw new IllegalStateException("Stockfish-Analyse fehlgeschlagen.", exception.getCause());
        } catch (TimeoutException exception) {
            throw new IllegalStateException("Stockfish-Analyse hat das Zeitlimit überschritten.", exception);
        } finally {
            process.destroyForcibly();
        }
    }

    private String readBestMove(Process process) {
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(process.getInputStream(), StandardCharsets.UTF_8))) {
            String line;
            while ((line = reader.readLine()) != null) {
                if (line.startsWith("bestmove ")) {
                    String[] parts = line.split("\\s+");
                    return parts.length > 1 ? parts[1] : "(none)";
                }
            }
            throw new IllegalStateException("Stockfish hat keinen Zug zurückgegeben.");
        } catch (IOException exception) {
            throw new IllegalStateException("Stockfish-Ausgabe konnte nicht gelesen werden.", exception);
        }
    }
}
