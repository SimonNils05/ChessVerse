# ChessVerse

ChessVerse ist ein Community-orientiertes Schach-Webprojekt mit orange-weißem Next.js-Frontend, Spring-Boot-API, PostgreSQL und Stockfish.

## MVP-Funktionen

- Responsiver Community-Feed mit Beiträgen und Likes
- Konto erstellen und anmelden; JWT wird als HttpOnly-Cookie über den Next.js-Proxy verwaltet
- Lokales Schachbrett mit legalen Zügen, Zugverlauf und Zurücksetzen
- Stockfish-Zugvorschlag über die geschützte API
- PostgreSQL-Persistenz für Nutzer, Beiträge und Likes

Online-Matchmaking, persistente Spielstände, Kommentare, Chat, Clubs und Follower-Synchronisierung sind noch nicht implementiert.
Die Startseite enthält außerdem illustrative Demo-Beiträge und Beispielprofile; echte Community-Beiträge werden über das Backend geladen und gespeichert.

## Mit Docker starten

Voraussetzung: Docker mit Compose.

```bash
docker compose up --build
```

Danach ist die Website unter <http://localhost:3000> erreichbar. Die Datenbank läuft intern im Compose-Netzwerk.

Für einen Einsatz außerhalb der lokalen Entwicklung `JWT_SECRET` und `POSTGRES_PASSWORD` als Umgebungsvariablen setzen, starke eigene Werte verwenden und die Beispielwerte nicht produktiv nutzen. Bei HTTPS zusätzlich `COOKIE_SECURE=true` setzen.

## Ohne Docker

Benötigt werden Node.js 22, Java 21, Maven, PostgreSQL und Stockfish.

Frontend:

```bash
npm install
npm run dev
```

Backend, aus `backend/`:

```bash
mvn spring-boot:run
```

Die Standardkonfiguration erwartet PostgreSQL unter `localhost:5432` mit Datenbank, Nutzer und Passwort `chessverse`. Werte und JWT-Schlüssel können über die Umgebungsvariablen in `backend/src/main/resources/application.yml` überschrieben werden.
