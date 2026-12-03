<?php
// ─────────────────────────────────────────────────────────────
//  LOREKEEP API — shared bootstrap
//  Every endpoint starts with:  require __DIR__ . '/_lib/bootstrap.php';
//  Plain PHP 8 + PDO. No Composer. Works on XAMPP and cPanel.
// ─────────────────────────────────────────────────────────────

declare(strict_types=1);

if (!defined('LOREKEEP_API')) {
    define('LOREKEEP_API', true);
}
if (basename($_SERVER['SCRIPT_FILENAME'] ?? '') === basename(__FILE__)) {
    http_response_code(404);
    exit;
}

require_once dirname(__DIR__) . '/config.php';

// ── Errors: log them, never show them ─────────────────────────
ini_set('display_errors', '0');
ini_set('display_startup_errors', '0');
ini_set('log_errors', '1');
error_reporting(E_ALL);
if (lk_config()['log_file'] !== '') {
    ini_set('error_log', (string) lk_config()['log_file']);
}
date_default_timezone_set('UTC');

set_error_handler(static function (int $severity, string $message, string $file, int $line): bool {
    if (!(error_reporting() & $severity)) {
        return false;
    }
    if ($severity === E_DEPRECATED || $severity === E_USER_DEPRECATED) {
        error_log("[lorekeep-api] deprecated: $message in $file:$line");
        return true; // log only — a newer PHP on the host must not break the API
    }
    throw new ErrorException($message, 0, $severity, $file, $line);
});

set_exception_handler(static function (Throwable $e): void {
    error_log('[lorekeep-api] ' . get_class($e) . ': ' . $e->getMessage() . ' in ' . $e->getFile() . ':' . $e->getLine());
    if (!headers_sent()) {
        lk_send(500, ['ok' => false, 'error' => 'server_error', 'message' => 'The archive server hit a problem. Try again shortly.']);
    }
    exit;
});

// ── Response headers ──────────────────────────────────────────
header_remove('X-Powered-By');
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');
header('X-Frame-Options: DENY');
header('Cache-Control: no-store, max-age=0');
header("Content-Security-Policy: default-src 'none'; frame-ancestors 'none'");

/** Send a JSON response and stop. */
function lk_send(int $status, array $data): never
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function lk_ok(array $data = []): never
{
    lk_send(200, ['ok' => true] + $data);
}

function lk_fail(int $status, string $code, string $message, array $extra = []): never
{
    lk_send($status, ['ok' => false, 'error' => $code, 'message' => $message] + $extra);
}

/** Allow only the given HTTP methods. Returns the method. */
function lk_method(string ...$allowed): string
{
    $method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
    if (!in_array($method, $allowed, true)) {
        header('Allow: ' . implode(', ', $allowed));
        lk_fail(405, 'method_not_allowed', 'Method not allowed.');
    }
    return $method;
}

/** Parse a JSON request body (max 64 KB, must be a JSON object). */
function lk_body(): array
{
    $type = strtolower($_SERVER['CONTENT_TYPE'] ?? '');
    if (!str_starts_with($type, 'application/json')) {
        lk_fail(415, 'unsupported_media_type', 'Send JSON.');
    }
    $raw = file_get_contents('php://input', false, null, 0, 65537);
    if ($raw === false || strlen($raw) > 65536) {
        lk_fail(413, 'too_large', 'Request too large.');
    }
    try {
        $data = json_decode($raw === '' ? '{}' : $raw, true, 16, JSON_THROW_ON_ERROR);
    } catch (JsonException) {
        lk_fail(400, 'bad_json', 'Malformed JSON.');
    }
    if (!is_array($data) || array_is_list($data) && $data !== []) {
        lk_fail(400, 'bad_json', 'Expected a JSON object.');
    }
    return $data;
}

/** A trimmed string field from the body, or '' if missing / not a string. */
function lk_str(array $body, string $key): string
{
    $v = $body[$key] ?? '';
    return is_string($v) ? trim($v) : '';
}

// ── Database ──────────────────────────────────────────────────
function lk_db(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }
    $c = lk_config();
    $dsn = sprintf('mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4', $c['db_host'], (int) $c['db_port'], $c['db_name']);
    $pdo = new PDO($dsn, (string) $c['db_user'], (string) $c['db_pass'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
        PDO::ATTR_STRINGIFY_FETCHES => false,
    ]);
    $pdo->exec("SET time_zone = '+00:00'");
    return $pdo;
}

/** MySQL DATETIME (UTC) → ISO-8601 string. */
function lk_iso(?string $dt): ?string
{
    return $dt === null ? null : str_replace(' ', 'T', $dt) . 'Z';
}

// ── Request context ───────────────────────────────────────────
function lk_is_https(): bool
{
    if (!empty($_SERVER['HTTPS']) && strtolower((string) $_SERVER['HTTPS']) !== 'off') {
        return true;
    }
    if ((int) ($_SERVER['SERVER_PORT'] ?? 0) === 443) {
        return true;
    }
    return lk_config()['trust_proxy'] && strtolower($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
}

function lk_client_ip(): string
{
    $ip = (string) ($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0');
    if (lk_config()['trust_proxy'] && !empty($_SERVER['HTTP_X_FORWARDED_FOR'])) {
        $first = trim(explode(',', (string) $_SERVER['HTTP_X_FORWARDED_FOR'])[0]);
        if (filter_var($first, FILTER_VALIDATE_IP)) {
            $ip = $first;
        }
    }
    return substr($ip, 0, 45);
}

// ── Session ───────────────────────────────────────────────────
function lk_session_start(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    $c = lk_config();
    $idle = max(300, (int) $c['session_idle_seconds']);
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    ini_set('session.use_trans_sid', '0');
    ini_set('session.cookie_httponly', '1');
    ini_set('session.gc_maxlifetime', (string) $idle);
    if ($c['session_save_path'] !== '') {
        session_save_path((string) $c['session_save_path']);
    }
    // Scope the cookie to this API folder, e.g. /lorekeep/api/
    $dir = str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/api/x.php'));
    $path = rtrim($dir, '/') . '/';
    session_name('LKSESS');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => $path,
        'secure' => lk_is_https(),
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();

    $now = time();
    if (isset($_SESSION['uid'], $_SESSION['seen']) && $now - (int) $_SESSION['seen'] > $idle) {
        // Idle too long: drop the sign-in, keep nothing.
        $_SESSION = ['expired' => true];
        session_regenerate_id(true);
    }
    $_SESSION['seen'] = $now;
    if (empty($_SESSION['csrf']) || !is_string($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
    }
}

/** Every state-changing request must echo the session's CSRF token in X-CSRF-Token. */
function lk_require_csrf(): void
{
    lk_session_start();
    $sent = (string) ($_SERVER['HTTP_X_CSRF_TOKEN'] ?? '');
    if ($sent === '' || !hash_equals((string) $_SESSION['csrf'], $sent)) {
        lk_fail(403, 'csrf', 'Security token missing or out of date. Reload the page and try again.');
    }
}

function lk_destroy_session(): void
{
    lk_session_start();
    $_SESSION = [];
    $p = session_get_cookie_params();
    setcookie(session_name(), '', [
        'expires' => time() - 42000,
        'path' => $p['path'],
        'secure' => $p['secure'],
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_destroy();
}

// ── Users ─────────────────────────────────────────────────────
function lk_role_for(string $email): string
{
    $author = lk_config()['author_email'];
    return $author !== '' && hash_equals($author, strtolower($email)) ? 'author' : 'reader';
}

function lk_clearance(string $role): array
{
    return $role === 'author'
        ? ['level' => 5, 'title' => 'Archivist', 'label' => 'Level 5 — Archivist']
        : ['level' => 1, 'title' => 'Field reader', 'label' => 'Level 1 — Field reader'];
}

/** The signed-in user row, or null. Role is re-derived from config every request. */
function lk_current_user(): ?array
{
    static $user = false;
    if ($user !== false) {
        return $user;
    }
    lk_session_start();
    $uid = $_SESSION['uid'] ?? null;
    if (!is_int($uid)) {
        return $user = null;
    }
    $st = lk_db()->prepare('SELECT id, email, agent_name, role, agent_code, created_at, last_login_at FROM users WHERE id = ?');
    $st->execute([$uid]);
    $row = $st->fetch();
    if (!$row) {
        unset($_SESSION['uid']);
        return $user = null;
    }
    $role = lk_role_for($row['email']);
    if ($role !== $row['role']) {
        lk_db()->prepare('UPDATE users SET role = ? WHERE id = ?')->execute([$role, $row['id']]);
        $row['role'] = $role;
    }
    return $user = $row;
}

function lk_require_user(): array
{
    $u = lk_current_user();
    if ($u === null) {
        lk_fail(401, 'not_signed_in', 'Sign in to use this.');
    }
    return $u;
}

function lk_require_author(): array
{
    $u = lk_require_user();
    if ($u['role'] !== 'author') {
        lk_fail(403, 'clearance', 'Clearance insufficient. Author mode is for the Archivist only.');
    }
    return $u;
}

/** What the browser is allowed to know about a user. */
function lk_public_user(array $u): array
{
    return [
        'agentName' => $u['agent_name'],
        'agentCode' => $u['agent_code'],
        'email' => $u['email'],
        'role' => $u['role'],
        'clearance' => lk_clearance($u['role']),
        'memberSince' => lk_iso($u['created_at']),
        'lastLoginAt' => lk_iso($u['last_login_at']),
    ];
}

// ── Catalogue (generated from src/data at build time) ─────────
function lk_catalog(): array
{
    static $cat = null;
    if ($cat === null) {
        $file = dirname(__DIR__) . '/catalog.json';
        $cat = json_decode((string) file_get_contents($file), true, 32, JSON_THROW_ON_ERROR);
    }
    return $cat;
}

/** Validates an archive item reference against the real data. */
function lk_item(array $body): array
{
    $type = lk_str($body, 'itemType');
    $id = lk_str($body, 'itemId');
    $items = lk_catalog()['items'] ?? [];
    if (!isset($items[$type]) || !in_array($id, $items[$type], true)) {
        lk_fail(422, 'unknown_item', 'No such file in the archive.');
    }
    return [$type, $id];
}

// ── Throttling ────────────────────────────────────────────────
function lk_prune_attempts(): void
{
    if (random_int(1, 50) === 1) {
        lk_db()->exec('DELETE FROM login_attempts WHERE attempted_at < UTC_TIMESTAMP() - INTERVAL 2 DAY');
    }
}

function lk_record_attempt(string $kind, string $email): void
{
    lk_db()->prepare('INSERT INTO login_attempts (kind, email, ip, attempted_at) VALUES (?, ?, ?, UTC_TIMESTAMP())')
        ->execute([$kind, $email, lk_client_ip()]);
}
