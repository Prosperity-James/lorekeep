<?php
// Loads config.local.php over safe defaults. Not reachable from the web (.htaccess),
// and prints nothing if it is requested directly.

if (!defined('LOREKEEP_API')) {
    http_response_code(404);
    exit;
}

function lk_config(): array
{
    static $config = null;
    if ($config !== null) {
        return $config;
    }
    $defaults = [
        'db_host' => 'localhost',
        'db_port' => 3306,
        'db_name' => 'lorekeep',
        'db_user' => '',
        'db_pass' => '',
        'author_email' => 'phantomartz1ne@gmail.com',
        'author_signup_key' => '',
        'session_idle_seconds' => 7200,
        'session_save_path' => '',
        'log_file' => '',
        'trust_proxy' => false,
    ];
    $local = __DIR__ . '/config.local.php';
    $loaded = is_file($local) ? require $local : [];
    if (!is_array($loaded)) {
        $loaded = [];
    }
    $config = array_merge($defaults, $loaded);
    $config['author_email'] = strtolower(trim((string) $config['author_email']));
    return $config;
}
