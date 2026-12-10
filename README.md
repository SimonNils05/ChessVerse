# ChessVerse

Eine Community-orientierte Schach-Webanwendung mit Next.js, TypeScript, Tailwind CSS, shadcn/ui-Komponenten, Spring Boot, PostgreSQL und Stockfish.

Aktuelle App-Version: **1.0.2**.

## GitHub Pages

Der Push auf `main` baut die Website als statische Next.js-Seite und veröffentlicht den Inhalt von `out/` automatisch über GitHub Actions. Next.js erzeugt dabei `out/index.html`; eine manuell gepflegte `index.html` ist nicht nötig.

Aktiviere einmalig unter **Repository Settings → Pages** die Veröffentlichung über **GitHub Actions**. Nach dem nächsten Push ist die Seite über die GitHub-Pages-URL des Repositories erreichbar.

Ohne Backend-Konfiguration funktionieren das lokale Schachbrett, die Demo-Beiträge, lokale Likes und das Erstellen lokaler Demo-Beiträge. Anmeldung, persistente Community-Beiträge/-Likes und Stockfish benötigen ein separat erreichbares Backend.

Um das Backend mit der statischen Seite zu verbinden:

1. Stelle Spring Boot, PostgreSQL und Stockfish separat bereit.
2. Setze im GitHub-Repository die Actions-Variable `API_BASE_URL` auf die öffentliche Basis-URL des Backends (ohne `/api`).
3. Setze im Backend `CORS_ALLOWED_ORIGINS` auf die GitHub-Pages-Origin, zum Beispiel `https://simonnils05.github.io`.
4. Erlaube im Backend HTTPS und setze für Produktion einen eigenen `JWT_SECRET`.

Die Anmeldung verwendet für die statische Bereitstellung ein kurzlebiges JWT im `sessionStorage`. Verwende ausschließlich HTTPS und eine vertrauenswürdige Backend-Origin.

Für lokale Entwicklung stellt Docker Compose PostgreSQL unter `localhost:5432` bereit; Spring Boot verbindet sich mit diesem Datenbankdienst und legt die benötigten Tabellen beim Start an. Der Frontend-Build erhält die API-Adresse `http://localhost:8080`. Für GitHub Pages muss `API_BASE_URL` als Actions-Variable auf eine öffentlich erreichbare HTTPS-API zeigen und deren `CORS_ALLOWED_ORIGINS` die GitHub-Pages-Origin enthalten. Ohne diese Einstellung bleibt die Website im lokalen Demo-Modus und kann keine Konten dauerhaft speichern.

## Voraussetzungen

- [Node.js 22 LTS](https://nodejs.org/en/download) inklusive npm für die Frontend-Entwicklung.
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) mit Docker Compose für den kompletten Stack.

## Lokal starten

Nur das Frontend:

```bash
npm ci
npm run dev
```

Der Lichess Opening Explorer wird über das Backend geladen. Erstelle bei Lichess einen API-Token ohne Berechtigungen und setze ihn als `LICHESS_API_TOKEN`, bevor du den Stack startest. Der Token bleibt dadurch auf dem Server und wird nicht an den Browser ausgeliefert.

```powershell
$env:LICHESS_API_TOKEN = "DEIN_LICHESS_API_TOKEN"
docker compose up --build
```

Kompletter Stack mit PostgreSQL, Spring Boot und Stockfish:

```bash
docker compose up --build
```

Die Website läuft dann auf <http://localhost:3000>, die API auf <http://localhost:8080>. Für produktive Deployments `JWT_SECRET` und `POSTGRES_PASSWORD` mit eigenen sicheren Werten überschreiben.

Für ein lokales Testkonto `admin` kann vor dem Start des Stacks `LOCAL_TEST_USER_PASSWORD` in PowerShell oder in einer lokalen, ignorierten `.env`-Datei gesetzt werden. Das Konto wird angelegt, sofern noch kein Benutzer `admin` existiert. Das Passwort wird nur als Umgebungsvariable übergeben und mit BCrypt gespeichert; der lokale API-Port ist an `127.0.0.1` gebunden:

```powershell
$env:LOCAL_TEST_USER_PASSWORD = "DEIN_LOKALES_TESTPASSWORT"
docker compose up --build
```

Ohne `LOCAL_TEST_USER_PASSWORD` wird das Testkonto nicht angelegt.

## Noch nicht enthalten

Online-Matchmaking, persistente Spielstände, Kommentare, Chat, Clubs und serverseitig gespeicherte Follower-Beziehungen sind noch nicht implementiert.
