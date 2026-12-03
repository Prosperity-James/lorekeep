<?php
// GET api/session.php — who am I + CSRF token + my reading state.
// Called once when the app loads and after sign-in / sign-out.
declare(strict_types=1);
require __DIR__ . '/_lib/bootstrap.php';

lk_method('GET');
lk_session_start();

$expired = !empty($_SESSION['expired']);
unset($_SESSION['expired']);

$user = lk_current_user();
$out = [
    'csrf' => $_SESSION['csrf'],
    'user' => null,
    'expired' => $expired,
    'bookmarks' => [],
    'reads' => [],
    'progress' => null,
];

if ($user !== null) {
    $db = lk_db();
    $out['user'] = lk_public_user($user);

    $st = $db->prepare('SELECT item_type, item_id, created_at FROM bookmarks WHERE user_id = ? ORDER BY created_at DESC');
    $st->execute([$user['id']]);
    foreach ($st as $r) {
        $out['bookmarks'][] = ['itemType' => $r['item_type'], 'itemId' => $r['item_id'], 'savedAt' => lk_iso($r['created_at'])];
    }

    $st = $db->prepare('SELECT item_type, item_id, first_read_at, last_read_at FROM `reads` WHERE user_id = ? ORDER BY last_read_at DESC');
    $st->execute([$user['id']]);
    foreach ($st as $r) {
        $out['reads'][] = [
            'itemType' => $r['item_type'],
            'itemId' => $r['item_id'],
            'firstReadAt' => lk_iso($r['first_read_at']),
            'lastReadAt' => lk_iso($r['last_read_at']),
        ];
    }

    $st = $db->prepare('SELECT last_route, updated_at FROM progress WHERE user_id = ?');
    $st->execute([$user['id']]);
    if ($r = $st->fetch()) {
        $out['progress'] = ['route' => $r['last_route'], 'updatedAt' => lk_iso($r['updated_at'])];
    }
}

lk_ok($out);
