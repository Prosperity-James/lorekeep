<?php
// GET  api/bookmarks.php                                → my saved files
// POST api/bookmarks.php { itemType, itemId, saved }    → save / unsave one
declare(strict_types=1);
require __DIR__ . '/_lib/bootstrap.php';

$method = lk_method('GET', 'POST');
if ($method === 'POST') {
    lk_require_csrf();
}
$user = lk_require_user();
$db = lk_db();

if ($method === 'POST') {
    $body = lk_body();
    [$type, $id] = lk_item($body);
    if (!is_bool($body['saved'] ?? null)) {
        lk_fail(422, 'invalid', '`saved` must be true or false.');
    }
    if ($body['saved']) {
        $st = $db->prepare('SELECT COUNT(*) FROM bookmarks WHERE user_id = ?');
        $st->execute([$user['id']]);
        if ((int) $st->fetchColumn() >= 500) {
            lk_fail(422, 'limit', 'Saved files limit reached.');
        }
        $db->prepare('INSERT IGNORE INTO bookmarks (user_id, item_type, item_id, created_at) VALUES (?, ?, ?, UTC_TIMESTAMP())')
            ->execute([$user['id'], $type, $id]);
    } else {
        $db->prepare('DELETE FROM bookmarks WHERE user_id = ? AND item_type = ? AND item_id = ?')->execute([$user['id'], $type, $id]);
    }
}

$st = $db->prepare('SELECT item_type, item_id, created_at FROM bookmarks WHERE user_id = ? ORDER BY created_at DESC');
$st->execute([$user['id']]);
$list = [];
foreach ($st as $r) {
    $list[] = ['itemType' => $r['item_type'], 'itemId' => $r['item_id'], 'savedAt' => lk_iso($r['created_at'])];
}
lk_ok(['bookmarks' => $list]);
