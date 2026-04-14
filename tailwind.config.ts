# BAN-GT Admin Panel — Vollständige Anleitung

## Was du brauchst

- **Node.js 18+** oder **Bun** (für die Website)
- **Supabase-Account** (kostenlos auf supabase.com)
- **Minecraft Server** mit Paper 1.21.x
- **BAN-GT-5.2.0.jar** (das Plugin)

---

## Teil 1: Supabase einrichten

### 1.1 Tabellen erstellen

Gehe in deinem Supabase-Projekt zu **SQL Editor** und führe dieses SQL aus:

```sql
-- Bans
CREATE TABLE IF NOT EXISTS bangt_bans (
  id         BIGSERIAL PRIMARY KEY,
  uuid       TEXT NOT NULL,
  username   TEXT NOT NULL,
  reason     TEXT NOT NULL,
  banned_by  TEXT NOT NULL DEFAULT 'WebPanel',
  server     TEXT NOT NULL DEFAULT 'all',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  active     BOOLEAN DEFAULT true,
  ban_type   TEXT DEFAULT 'BAN'
);

-- Mutes
CREATE TABLE IF NOT EXISTS bangt_mutes (
  id         BIGSERIAL PRIMARY KEY,
  uuid       TEXT NOT NULL,
  username   TEXT NOT NULL,
  reason     TEXT NOT NULL,
  muted_by   TEXT NOT NULL DEFAULT 'WebPanel',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  active     BOOLEAN DEFAULT true
);

-- Warns
CREATE TABLE IF NOT EXISTS bangt_warns (
  id         BIGSERIAL PRIMARY KEY,
  uuid       TEXT NOT NULL,
  username   TEXT NOT NULL,
  reason     TEXT NOT NULL,
  warned_by  TEXT NOT NULL DEFAULT 'WebPanel',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Audit Log
CREATE TABLE IF NOT EXISTS bangt_audit (
  id           BIGSERIAL PRIMARY KEY,
  action       TEXT NOT NULL,
  target       TEXT NOT NULL,
  performed_by TEXT NOT NULL,
  reason       TEXT,
  server       TEXT DEFAULT 'WebPanel',
  extra        JSONB,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);
```

### 1.2 Row Level Security (RLS) — WICHTIG

Damit das Plugin schreiben kann, musst du entweder:

**Option A: RLS deaktivieren (einfach, nur für private Server)**
```sql
ALTER TABLE bangt_bans   DISABLE ROW LEVEL SECURITY;
ALTER TABLE bangt_mutes  DISABLE ROW LEVEL SECURITY;
ALTER TABLE bangt_warns  DISABLE ROW LEVEL SECURITY;
ALTER TABLE bangt_audit  DISABLE ROW LEVEL SECURITY;
```

**Option B: Service Role Key verwenden (sicherer)**
→ Supabase Dashboard → Settings → API → `service_role` Key kopieren
→ In `config.yml` bei `supabase.service-key` eintragen

### 1.3 API Keys notieren

Supabase Dashboard → **Settings → API**:
- **Project URL**: `https://xxxxx.supabase.co`
- **anon public Key**: `eyJh...` (für Website + Plugin)
- **service_role Key** (optional, für Plugin-Writes)

### 1.4 Auth-User erstellen

Supabase Dashboard → **Authentication → Users → Add user**:
- E-Mail: `admin@example.com`
- Passwort: Sicheres Passwort wählen

---

## Teil 2: Website starten

### 2.1 `.env` Datei anpassen

Öffne die Datei `.env` im Projektordner:

```env
VITE_SUPABASE_URL="https://DEINE-PROJECT-ID.supabase.co"
VITE_SUPABASE_PUBLISHABLE_KEY="eyJh... (anon public key)"
```

### 2.2 Abhängigkeiten installieren & starten

```bash
# Mit npm
npm install
npm run dev

# Mit bun (schneller)
bun install
bun run dev
```

Die Website ist dann unter **http://localhost:5173** erreichbar.

### 2.3 Für Produktion bauen

```bash
npm run build
# → erstellt den /dist Ordner
# Diesen kannst du auf Netlify, Vercel oder deinen Webserver hochladen
```

### 2.4 Lovable (wenn du das Projekt dort hostest)

1. Projekt in Lovable öffnen
2. **Share → Publish** klicken
3. Die öffentliche URL notieren

---

## Teil 3: Plugin einrichten

### 3.1 JAR installieren

Lege `BAN-GT-5.2.0.jar` in den `plugins/` Ordner deines Minecraft-Servers.

### 3.2 `config.yml` anpassen

Nach dem ersten Start findest du `plugins/BAN-GT/config.yml`.
Passe diese Einstellungen an:

```yaml
# Name deines Servers (wird im Audit Log angezeigt)
server-name: "Survival"

# Supabase-Verbindung
supabase:
  url: "https://DEINE-PROJECT-ID.supabase.co"
  anon-key: "eyJhbGci... (anon public key)"
  service-key: ""   # Optional: service_role key für sicheres Schreiben
  sync-interval-ticks: 100  # 100 ticks = 5 Sekunden
```

### 3.3 Server neu starten

Im Server-Log solltest du sehen:
```
[BAN-GT] Supabase Sync aktiv: https://xxxxx.supabase.co
```

---

## Teil 4: Wie die Synchronisation funktioniert

```
Plugin  ──ban/mute/warn──►  Supabase  ◄──── Website (React)
Plugin  ◄──── poll (5s) ────  Supabase
```

| Aktion | Was passiert |
|--------|-------------|
| `/mod ban Steve Hacking` | Sofort in Supabase gespeichert, auf Website sichtbar |
| `/mod unban Steve` | `active=false` in Supabase |
| `/mod mute Steve Spam` | In `bangt_mutes` gespeichert |
| `/mod warn Steve` | In `bangt_warns` gespeichert |
| Ban über Website | Plugin erkennt ihn beim nächsten Poll (max. 5s) und kickt den Spieler |
| Alle Aktionen | Werden in `bangt_audit` protokolliert |

---

## Teil 5: Verfügbare Seiten der Website

| Seite | URL | Funktion |
|-------|-----|----------|
| Dashboard | `/` | Statistiken + letzte Bans |
| Bans | `/bans` | Alle Bans verwalten, neue erstellen |
| Mutes | `/mutes` | Stummschaltungen verwalten |
| Verwarnungen | `/warns` | Warns nach Spieler gruppiert |
| Spieler | `/players` | Alle Spieler + Strafhistorie + Quick-Ban |
| Audit Log | `/audit` | Vollständiges Protokoll aller Aktionen |

---

## Häufige Probleme

### "Supabase Sync fehlgeschlagen"
→ Prüfe ob `url` und `anon-key` in `config.yml` korrekt sind
→ Prüfe ob RLS deaktiviert ist oder `service-key` gesetzt ist

### Spieler wird nicht gekickt nach Web-Ban
→ Warte 5 Sekunden (sync-interval-ticks: 100)
→ Prüfe ob der Spieler online ist
→ Prüfe ob die UUID in der Website-Ban korrekt ist

### Website zeigt keine Daten
→ Öffne Browser-Konsole (F12) und prüfe Fehlermeldungen
→ Prüfe ob die Tabellen in Supabase erstellt wurden
→ Prüfe ob RLS die Abfragen blockiert (SQL Editor: `SELECT * FROM bangt_bans`)

### Login schlägt fehl
→ Gehe zu Supabase → Authentication → Users
→ Stelle sicher dass der User existiert und bestätigt ist
→ Prüfe E-Mail-Adresse und Passwort

---

## Sicherheitshinweise

1. **Teile den `service_role` Key NIEMALS** in der Website oder im Git Repository
2. Der `service_role` Key gehört NUR in die `config.yml` des Plugins (serverseitig)
3. Für Produktion: Supabase RLS-Policies konfigurieren statt komplett deaktivieren
4. HTTPS für die Website verwenden (Vercel/Netlify machen das automatisch)

