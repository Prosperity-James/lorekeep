<?php
// ─────────────────────────────────────────────────────────────
//  LOREKEEP API — local configuration TEMPLATE
//
//  Copy this file to `config.local.php` (same folder) and fill it in.
//  config.local.php is git-ignored and blocked from the web by .htaccess.
//  Never commit real credentials.
// ─────────────────────────────────────────────────────────────

if (!defined('LOREKEEP_API')) {
    http_response_code(404);
    exit;
}

return [
    // Database (a dedicated user with SELECT/INSERT/UPDATE/DELETE on this DB only)
    'db_host' => 'localhost',
    'db_port' => 3306,
    'db_name' => 'lorekeep',
    'db_user' => 'lorekeep_app',
    'db_pass' => 'CHANGE-ME',

    // The account registered with this email is the author ("Archivist").
    // Everyone else is a reader. Checked on the server on every request.
    'author_email' => 'phantomartz1ne@gmail.com',

    // Registering the author email also needs this key (there is no email
    // verification, so this stops someone else claiming the author email first).
    // Use a long random string; share it with nobody.
    'author_signup_key' => 'CHANGE-ME-TO-A-LONG-RANDOM-STRING',

    // Sign-out after this many seconds without activity.
    'session_idle_seconds' => 7200,

    // Optional: a private folder for PHP session files (outside the web root is best).
    // '' = PHP's default.
    'session_save_path' => '',

    // Optional: write API errors to this file instead of PHP's default error log.
    'log_file' => '',

    // Set true only if the site sits behind a proxy/CDN that sets X-Forwarded-Proto / X-Forwarded-For.
    'trust_proxy' => false,
];
