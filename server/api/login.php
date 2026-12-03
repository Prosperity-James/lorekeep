<?php
// POST api/login.php  { email, password }
// Throttled: 5 failures per email + IP in 15 minutes, 30 failures per IP in 15 minutes.
declare(strict_types=1);
require __DIR__ . '/_lib/bootstrap.php';

const LK_WINDOW_MIN = 15;
const LK_MAX_PER_EMAIL_IP = 5;
const LK_MAX_PER_IP = 30;

lk_method('POST');
lk_require_csrf();
$body = lk_body();
$db = lk_db();
lk_prune_attempts();

$email = strtolower(lk_str($body, 'email'));
$password = is_string($body['password'] ?? null) ? $body['password'] : '';
if ($email === '' || $password === '' || strlen($email) > 254 || strlen($password) > 1024) {
    lk_fail(422, 'invalid', 'Enter your email and password.');
}

$ip = lk_client_ip();

/** Seconds until the oldest counted failure leaves the window. */
$retryAfter = static function (string $sql, array $args) use ($db): int {
    $st = $db->prepare($sql);
    $st->execute($args);
    $oldest = $st->fetchColumn();
    if (!$oldest) {
        return LK_WINDOW_MIN * 60;
    }
    $left = strtotime($oldest . ' UTC') + LK_WINDOW_MIN * 60 - time();
    return max(1, $left);
};

$st = $db->prepare("SELECT COUNT(*) FROM login_attempts WHERE kind = 'login' AND email = ? AND ip = ? AND attempted_at > UTC_TIMESTAMP() - INTERVAL " . LK_WINDOW_MIN . ' MINUTE');
$st->execute([$email, $ip]);
$perPair = (int) $st->fetchColumn();
$st = $db->prepare("SELECT COUNT(*) FROM login_attempts WHERE kind = 'login' AND ip = ? AND attempted_at > UTC_TIMESTAMP() - INTERVAL " . LK_WINDOW_MIN . ' MINUTE');
$st->execute([$ip]);
$perIp = (int) $st->fetchColumn();

if ($perPair >= LK_MAX_PER_EMAIL_IP || $perIp >= LK_MAX_PER_IP) {
    $wait = $perPair >= LK_MAX_PER_EMAIL_IP
        ? $retryAfter("SELECT MIN(t.attempted_at) FROM (SELECT attempted_at FROM login_attempts WHERE kind = 'login' AND email = ? AND ip = ? AND attempted_at > UTC_TIMESTAMP() - INTERVAL " . LK_WINDOW_MIN . ' MINUTE ORDER BY attempted_at DESC LIMIT ' . LK_MAX_PER_EMAIL_IP . ') t', [$email, $ip])
        : LK_WINDOW_MIN * 60;
    header('Retry-After: ' . $wait);
    lk_fail(429, 'throttled', 'Too many failed attempts. The door is locked for a while — try again later.', ['retryAfter' => $wait]);
}

$st = $db->prepare('SELECT id, password_hash FROM users WHERE email = ?');
$st->execute([$email]);
$row = $st->fetch();

// Same work whether or not the account exists, so timing reveals nothing.
$dummy = defined('PASSWORD_ARGON2ID')
    ? '$argon2id$v=19$m=65536,t=4,p=1$WUpxdHlOZHZlSUtvZ0JjSw$ClD/0inctXJmSQdsTN5cw7TsiIIsOmWRQEHlsIZ1DRk'
    : '$2y$10$BYoKjl2kjF3pgRyWwLPcU.Ds9tlGyfdAy5ERSb17yKKIZdXhuT/l.';
$valid = password_verify($password, $row ? $row['password_hash'] : $dummy) && $row !== false;

if (!$valid) {
    lk_record_attempt('login', $email);
    $left = LK_MAX_PER_EMAIL_IP - $perPair - 1;
    lk_fail(401, 'bad_credentials', 'Email or password is incorrect.', ['attemptsLeft' => max(0, $left)]);
}

// Upgrade the hash if PHP's preferred algorithm changed.
$algo = defined('PASSWORD_ARGON2ID') ? PASSWORD_ARGON2ID : PASSWORD_DEFAULT;
if (password_needs_rehash($row['password_hash'], $algo)) {
    $db->prepare('UPDATE users SET password_hash = ? WHERE id = ?')->execute([password_hash($password, $algo), $row['id']]);
}
$db->prepare("DELETE FROM login_attempts WHERE kind = 'login' AND email = ? AND ip = ?")->execute([$email, $ip]);
$db->prepare('UPDATE users SET last_login_at = UTC_TIMESTAMP() WHERE id = ?')->execute([$row['id']]);

session_regenerate_id(true);
$_SESSION = ['uid' => (int) $row['id'], 'seen' => time(), 'csrf' => bin2hex(random_bytes(32))];

lk_ok(['user' => lk_public_user(lk_current_user()), 'csrf' => $_SESSION['csrf']]);
