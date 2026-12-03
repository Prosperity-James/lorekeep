# LOREKEEP — Fictional Universe Archive

An immersive, classified-dossier style archive of the original worlds of **Phantom Artz**:
**Chronelius**, **HAVEN — The Social Reality Universe** and **Flamebound**.

Browse character files, search and filter them, open a dossier, explore a universe, read the
ability classification and the entry for HAVEN #1 “Sure Odds”.

**The one rule:** nothing is invented. Anything the author has not released is shown as
`CLASSIFIED` / `[REDACTED]` — and is a single `null` away from being filled in.

## Stack

React 19 · TypeScript · Vite 8 · Tailwind CSS v4 (CSS-first `@theme` in `src/index.css`) ·
`motion` (Framer Motion) · `lucide-react`. Fonts are self-hosted through `@fontsource`
(Anton, Archivo, IBM Plex Mono, Special Elite). No CDN and no network requests at runtime.

## Run

```bash
npm ci
npm run dev      # local dev server
npm run build    # type-check + production build into dist/
npm run preview  # serve the built dist/
```

`vite.config.ts` uses `base: './'`, and navigation is hash-based, so `dist/` can be dropped
into any sub-folder and opened as-is.

## Routes

| Hash | View |
| --- | --- |
| `#/` | Index / cover |
| `#/characters` | All files — search + filters. State lives in the URL: `?q=`, `?universe=`, `?role=`, `?class=` |
| `#/character/<id>` | A dossier (previous / next at the bottom) |
| `#/universes` | Universe index |
| `#/universe/<id>` | A universe file (`chronelius`, `haven`, `flamebound`) |
| `#/abilities` | Ability classification. `?class=temporal\|flame\|technology\|unclassified` |
| `#/story/sure-odds` | Story entry — HAVEN #1 |
| anything else | “File not found” |

## Structure

```
src/
  data/         typed content — the only place you need to edit
    types.ts        the data model (read the comments first)
    characters.ts   character files
    universes.ts    universe write-ups
    abilities.ts    ability classes, abilities, joint designations
    stories.ts      issues / story entries
    index.ts        lookups, search text, file-completeness maths
  components/   Header, Footer, CharacterCard, Portrait, Redaction, Gallery, Curtain, Reveal, Bits
  views/        Home, Characters, CharacterDetail, Universes, Abilities, Story, NotFound
  hooks/        useHashRoute (tiny hash router), usePageMeta
public/art/     the artwork
```

## Declassifying a field

Every field typed `Field<T>` in `src/data/types.ts` may be `null`. `null` renders as a
CLASSIFIED element. Replace it with the real value and the bar disappears — the file’s
“fields released” meter and its Declassified / Partially released / Sealed label are counted
from the data, so they update on their own.

```ts
// before
occupation: null,
// after
occupation: 'Whatever the author decides',
```

In `profile` paragraphs, wrap a phrase in `[[double brackets]]` to cover it with a
hover / focus / tap-to-reveal redaction bar:

```ts
profile: ['He was last seen at [[the old observatory]].'],
```

## Adding a character

1. Put any artwork in `public/art/` (WebP recommended).
2. Add an object to the array in `src/data/characters.ts`. Its position in the array is its
   shelf order (used for previous / next). Minimum:

```ts
{
  id: 'new-id',               // becomes #/character/new-id
  fileNo: 'LK-HVN-007',       // filing label only
  name: 'Name',
  alias: null,
  legalName: null,
  universe: 'haven',          // 'chronelius' | 'haven' | 'flamebound'
  role: 'key',                // 'lead' | 'key' | 'executive' | 'unassigned'
  classId: 'technology',      // 'temporal' | 'flame' | 'technology' | 'unclassified'
  abilityIds: [],             // ids from abilities.ts
  designation: null,
  occupation: null,
  affiliation: null,
  location: null,
  firstAppearance: null,
  appearance: null,
  equipment: null,
  profile: null,
  confirmed: ['At least one thing that is definitely true.'],
  links: [],                  // [{ id: 'madz', note: 'How they are connected' }]
  portrait: null,             // or { src: 'art/file.webp', alt: '…', position: '50% 20%' }
  gallery: [],
}
```

With `portrait: null` the file gets the designed “NO IMAGE ON FILE” plate. Search, filters,
counts, the universe page and the ability index all pick the new file up automatically.

To add a universe, role or ability class, extend the union in `types.ts` first — TypeScript
will then point at every place that needs the new entry.

## Accounts (PHP + MySQL)

Optional agent accounts, served by a small plain-PHP API in `server/api/` (PHP 8, PDO, no
Composer). Accounts unlock:

| Hash | What |
| --- | --- |
| `#/signup` | Open an agent file (agent name, email, password + confirm, strength meter). Issues an agent code (`LK-AGT-0001`) and shows the agent card |
| `#/login?next=/character/madz` | Sign in; returns to `next`. Show/hide password, throttling message |
| `#/agent` | Your dossier: code, clearance, member since, “N of 12 character files read” (counted from the data), saved files, resume link |
| `#/author` | Author mode (Archivist only): every `null` field across characters and universes; declassify / edit / re-classify |
| `#/declassified` | Public log of declassify / amend / re-classify events, newest first |

Signed-in readers also get a **Save file** toggle on character, universe and story pages,
**Read** marks on character cards, and a “Continue where you left off” link on the index.

**How it fits together.** The app calls the API at the relative path `api/…`, so it works under
any folder. On load it calls `api/session.php` (who am I + CSRF token + saved/read/progress) and
`api/overrides.php` (public). Declassified fields are merged over `src/data` in the browser, so
meters, search and cards update for every visitor. **Static data always wins:** an override can
only fill a field that is `null` in `src/data`.

**Offline mode.** If `api/` is missing or answers with anything but our JSON (the static copy in
the portfolio, a file server), the archive works exactly as before; sign-in / sign-up pages show
an “Accounts are offline here” notice and no account UI appears elsewhere.

### Files

```
server/
  schema.sql             tables: users, login_attempts, bookmarks, reads, progress, field_overrides, override_log
  api/
    .htaccess            no listings; denies config*.php, catalog.json, dotfiles, *.sql …
    config.php           loads config.local.php over defaults
    config.example.php   template → copy to config.local.php (git-ignored, never commit it)
    catalog.json         GENERATED whitelist of item ids + declassifiable fields (npm run catalog)
    _lib/bootstrap.php   errors, JSON, PDO, sessions, CSRF, roles (denied to the web)
    session.php register.php login.php logout.php bookmarks.php reads.php progress.php
    overrides.php declassified.php
scripts/build-catalog.mjs   writes catalog.json from src/data (runs before every build)
src/data/classifiable.ts    which null fields are editable, and in what shape
src/data/overrides.ts       merges overrides over the data
src/lib/api.ts, account.tsx client + account state
deploy-xampp.ps1            build + copy to C:\xampp\htdocs\lorekeep (and -Portfolio)
```

### Running on XAMPP (Windows)

1. Start Apache and MySQL from the XAMPP Control Panel.
2. First time only — create the database, a dedicated user and the tables (phpMyAdmin or):
   ```sql
   CREATE DATABASE lorekeep CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   CREATE USER 'lorekeep_app'@'localhost' IDENTIFIED BY '<long random password>';
   GRANT SELECT, INSERT, UPDATE, DELETE ON lorekeep.* TO 'lorekeep_app'@'localhost';
   ```
   (also `'lorekeep_app'@'127.0.0.1'` if MySQL sees TCP connections as 127.0.0.1), then import
   `server/schema.sql` into `lorekeep`.
3. Copy `server/api/config.example.php` to `server/api/config.local.php` and fill in the DB
   password and a long random `author_signup_key`.
4. `.\deploy-xampp.ps1` (builds, then mirrors `dist\` + `server\api\` into `C:\xampp\htdocs\lorekeep`).
5. Open **http://localhost/lorekeep/**.

`npm run dev` also works: Vite proxies `/api` to `http://localhost/lorekeep/api` (Apache must be
running and the API deployed). `.\deploy-xampp.ps1 -Portfolio` also refreshes the static copy in
`phantom-artz\public\projects\lorekeep\` (offline mode there).

### Deploying to cPanel

1. **MySQL® Databases:** create a database and a user, add the user to the database with
   SELECT, INSERT, UPDATE, DELETE (names get a prefix, e.g. `acct_lorekeep`, `acct_lkapp`).
2. **phpMyAdmin:** select the database → Import → `server/schema.sql`.
3. Run `.\deploy-xampp.ps1` locally (or `npm run build`), then upload the contents of
   `C:\xampp\htdocs\lorekeep\` (app + `api\`) to e.g. `public_html/lorekeep/`.
4. On the server, create `api/config.local.php` from `config.example.php` with the cPanel DB
   name / user / password, your `author_signup_key`, and (recommended) a `session_save_path`
   outside `public_html`. Don't upload your local XAMPP `config.local.php`.
5. Use PHP 8.1+ (MultiPHP Manager) and HTTPS; the session cookie is marked Secure automatically.

### The author account

The account whose email equals `author_email` in `config.local.php`
(`phantomartz1ne@gmail.com`) is the **Archivist** (Level 5); everyone else is a Field reader
(Level 1). The role is re-checked on the server on every request, so changing `author_email`
takes effect immediately. Because there is no email verification, registering the author email
also requires the **archivist key** (`author_signup_key`): the sign-up form asks for it when you
enter that email. To create the author account: open `#/signup`, use the author email, enter
the key from `config.local.php`.

**Forgotten passwords:** there is no email reset (XAMPP can't send mail). To reissue access,
set a new hash in phpMyAdmin, e.g. generate one with
`php -r "echo password_hash('new-password-here', PASSWORD_DEFAULT);"` and paste it into
`users.password_hash`.

### Security notes

- Passwords: 10–72 characters, `password_hash` (argon2id where available, else bcrypt); a few
  common passwords and passwords containing the email name are refused.
- Every query uses PDO prepared statements; all input is validated and length-limited.
  Bookmarks/reads/progress accept only real item ids; overrides accept only whitelisted
  (entity, field) pairs from `catalog.json`, with a shape check per field.
- Login failures return one generic message; 5 failures per email + IP (30 per IP) in 15 minutes
  lock sign-in (`429` + `Retry-After`). Sign-ups are limited to 10 per IP per hour.
- Sessions: own cookie `LKSESS`, HttpOnly, SameSite=Lax, Secure on HTTPS, path scoped to
  `…/api/`, strict mode, id regenerated on sign-in, 2-hour idle timeout, logout destroys the
  server session.
- CSRF: every POST must send the session token in `X-CSRF-Token` (sign-in and sign-up included).
- Errors are logged (PHP error log, or `log_file`) and never shown; clients get JSON with proper
  status codes. Responses carry `nosniff`, `no-store`, `X-Frame-Options: DENY` and a strict CSP.

### Testing

- `php -l` on every file in `server/api`.
- `node scripts/e2e-accounts.mjs reader|author|offline` drives headless Edge through the flows
  and writes screenshots to `screenshots/accounts/`. The `author` run needs `author_email`
  temporarily set to `author.test@example.com` in the **deployed** `api/config.local.php`
  (re-run `deploy-xampp.ps1` afterwards to restore it).
- Test accounts use `*.test@example.com` / `browser.reader@example.com`; remove them afterwards:
  `DELETE FROM users WHERE email LIKE '%@example.com'; DELETE FROM login_attempts;`
  (bookmarks, reads and progress cascade).

## Accessibility & motion

Semantic landmarks, one `h1` per view, a skip link, focus moved to the content on navigation,
visible focus rings, keyboard-operable filters and a native `<dialog>` lightbox. Redacted
content is announced as “Classified. File incomplete — awaiting author.” rather than as block
characters; reveal-bars are real buttons whose text is always in the DOM. Motion respects
`prefers-reduced-motion` (`MotionConfig reducedMotion="user"` plus a CSS rule).

---

Designed & built by Phantom Artz.
