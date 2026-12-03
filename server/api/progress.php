<?php
// GET  api/progress.php            → where I left off
// POST api/progress.php { route }  → remember a route, e.g. "/character/madz"
declare(strict_types=1);
require __DIR__ . '/_lib/bootstrap.php';

$method = lk_method('GET', 'POST');
if ($method === 'POST') {
    lk_require_csrf();
}
$user = lk_require_user();
$db = lk_db();

if ($method === 'POST') {
    $route = lk_str(lk_body(), 'route');
    // Only archive routes: "/characters", "/character/<id>", "/universe/<id>", "/story/<id>", "/abilities", "/universes"
    if (strlen($route) > 200 || !preg_match('~^/(characters|universes|abilities|declassified|(character|universe|story)/[a-z0-9-]{1,64})$~', $route)) {
        lk_fail(422, 'invalid', 'Not an archive route.');
    }
    if (preg_match('~^/(character|universe|story)/(.+)$~', $route, $m)) {
        lk_item(['itemType' => $m[1], 'itemId' => $m[2]]);
    }
    $db->prepare('INSERT INTO progress (user_id, last_route, updated_at) VALUES (?, ?, UTC_TIMESTAMP())
                  ON DUPLICATE KEY UPDATE last_route = VALUES(last_route), updated_at = UTC_TIMESTAMP()')
        ->execute([$user['id'], $route]);
}

$st = $db->prepare('SELECT last_route, updated_at FROM progress WHERE user_id = ?');
$st->execute([$user['id']]);
$r = $st->fetch();
lk_ok(['progress' => $r ? ['route' => $r['last_route'], 'updatedAt' => lk_iso($r['updated_at'])] : null]);
