# Wiki.js setup

This directory contains a Docker Compose setup for Wiki.js.

## Run locally

```bash
cd wikijs
cp .env.example .env
# Edit .env and replace the example password
docker compose up -d
```

Open `http://localhost:3000` and complete the administrator setup wizard.

## Deploy to a server

Run Docker Compose on a Linux server, open port 3000 or put a reverse proxy (Nginx/Caddy) in front of it, and configure HTTPS. Use a PostgreSQL password stored outside version control.
