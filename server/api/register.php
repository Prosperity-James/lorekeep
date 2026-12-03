<?php
// POST api/register.php  { agentName, email, password, authorKey? }
// Creates a reader account (or the author account, with the archivist key) and signs it in.
declare(strict_types=1);
require __DIR__ . '/_lib/bootstrap.php';

lk_method('POST');
lk_require_csrf();
$body = lk_body();
$db = lk_db();
lk_prune_attempts();

// Throttle sign-ups per IP: 10 per hour.
$st = $db->prepare("SELECT COUNT(*) FROM login_attempts WHERE kind = 'register' AND ip = ? AND attempted_at > UTC_TIMESTAMP() - INTERVAL 1 HOUR");
$st->execute([lk_client_ip()]);
if ((int) $st->fetchColumn() >= 10) {
    header('Retry-After: 3600');
    lk_fail(429, 'throttled', 'Too many new files opened from this connection. Try again in an hour.', ['retryAfter' => 3600]);
}

$agentName = preg_replace('/\s+/u', ' ', lk_str($body, 'agentName')) ?? '';
$email = strtolower(lk_str($body, 'email'));
$password = is_string($body['password'] ?? null) ? $body['password'] : '';
$authorKey = lk_str($body, 'authorKey');

$errors = [];
if ($agentName === '' || mb_strlen($agentName) < 2 || mb_strlen($agentName) > 40) {
    $errors['agentName'] = 'Agent name must be 2–40 characters.';
} elseif (!preg_match("/^[\\p{L}\\p{N}][\\p{L}\\p{N} .'_-]*$/u", $agentName)) {
    $errors['agentName'] = 'Use letters, numbers, spaces, dots, hyphens, apostrophes or underscores.';
}
if ($email === '' || strlen($email) > 254 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors['email'] = 'Enter a valid email address.';
}
$len = mb_strlen($password);
if ($len < 10) {
    $errors['password'] = 'Password must be at least 10 characters.';
} elseif (strlen($password) > 72) {
    $errors['password'] = 'Password must be at most 72 bytes (about 72 characters).';
} elseif (preg_match('/^(.)\1+$/su', $password)) {
    $errors['password'] = 'Password cannot be one character repeated.';
} else {
    $lower = mb_strtolower($password);
    $common = ['password123', 'password1234', '1234567890', '12345678910', 'qwertyuiop', 'iloveyou123', 'letmein1234', 'lorekeep123', 'administrator', 'qwerty12345', 'abcdefghij', '0987654321'];
    $local = $email !== '' ? explode('@', $email)[0] : '';
    if (in_array($lower, $common, true)) {
        $errors['password'] = 'That password is on every attacker’s list. Pick another.';
    } elseif (strlen($local) >= 4 && str_contains($lower, $local)) {
        $errors['password'] = 'Password should not contain your email name.';
    }
}
if ($errors) {
    lk_record_attempt('register', $email);
    lk_fail(422, 'invalid', 'Some fields need attention.', ['fields' => $errors]);
}

$role = lk_role_for($email);
if ($role === 'author') {
    $key = (string) lk_config()['author_signup_key'];
    if ($key === '' || $authorKey === '' || !hash_equals($key, $authorKey)) {
        lk_record_attempt('register', $email);
        lk_fail(403, 'archivist_key_required', 'This email is reserved for the Archivist. Enter the archivist key to claim it.', [
            'fields' => ['authorKey' => $authorKey === '' ? 'Archivist key required.' : 'That archivist key is not correct.'],
        ]);
    }
}

$st = $db->prepare('SELECT 1 FROM users WHERE email = ?');
$st->execute([$email]);
if ($st->fetchColumn()) {
    lk_record_attempt('register', $email);
    lk_fail(409, 'email_taken', 'That email is already registered. Sign in instead.', ['fields' => ['email' => 'Already registered — sign in instead.']]);
}

$algo = defined('PASSWORD_ARGON2ID') ? PASSWORD_ARGON2ID : PASSWORD_DEFAULT;
$hash = password_hash($password, $algo);

$db->beginTransaction();
try {
    $db->prepare('INSERT INTO users (email, agent_name, password_hash, role, created_at, last_login_at) VALUES (?, ?, ?, ?, UTC_TIMESTAMP(), UTC_TIMESTAMP())')
        ->execute([$email, $agentName, $hash, $role]);
    $id = (int) $db->lastInsertId();
    $db->prepare("UPDATE users SET agent_code = CONCAT('LK-AGT-', LPAD(id, 4, '0')) WHERE id = ?")->execute([$id]);
    $db->commit();
} catch (PDOException $e) {
    $db->rollBack();
    if ($e->getCode() === '23000') { // a parallel sign-up won the race
        lk_fail(409, 'email_taken', 'That email is already registered. Sign in instead.', ['fields' => ['email' => 'Already registered — sign in instead.']]);
    }
    throw $e;
}
lk_record_attempt('register', $email);

// Sign in: fresh session id, fresh CSRF token.
session_regenerate_id(true);
$_SESSION = ['uid' => $id, 'seen' => time(), 'csrf' => bin2hex(random_bytes(32))];

$user = lk_current_user();
http_response_code(201);
lk_send(201, ['ok' => true, 'user' => lk_public_user($user), 'csrf' => $_SESSION['csrf']]);
