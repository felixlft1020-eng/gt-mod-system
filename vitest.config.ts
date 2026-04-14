# GitHub Pages Deployment — BAN-GT Admin Panel

## Schnellstart

### Schritt 1: Repository vorbereiten

1. Neues GitHub-Repository erstellen (z.B. `bangt-panel`)
2. Website-Dateien hochladen

### Schritt 2: GitHub Actions Workflow erstellen

Erstelle `.github/workflows/deploy.yml`:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm install
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist
      - uses: actions/deploy-pages@v4
```

### Schritt 3: GitHub Pages aktivieren

1. Repository → **Settings → Pages**
2. Source: **GitHub Actions**
3. Warten bis der Workflow läuft

### Schritt 4: Supabase konfigurieren

In `src/integrations/supabase/client.ts` sind die Keys bereits eingetragen.
Falls du eigene Keys hast, ersetze sie in `.env`:

```env
VITE_SUPABASE_URL="https://dein-projekt.supabase.co"
VITE_SUPABASE_PUBLISHABLE_KEY="eyJ..."
```

### Custom Domain (optional)

1. Repository → **Settings → Pages → Custom domain**
2. CNAME-Record bei deinem DNS-Anbieter anlegen

## URL

Nach dem Deploy erreichbar unter:
```
https://dein-username.github.io/bangt-panel/
```

(mit `#/` als Router, z.B. `https://user.github.io/bangt-panel/#/bans`)

## Hinweis zu .env

**Wichtig:** Die `.env` Datei mit dem `anon-key` ist in Ordnung für GitHub Pages.
Der anon-key ist **öffentlich** und durch Supabase RLS geschützt.
Den `service_role` key **niemals** im Frontend verwenden!
