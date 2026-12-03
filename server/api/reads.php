<?php
// GET  api/reads.php                       → files I have opened
// POST api/reads.php { itemType, itemId }  → record that I opened one
declare(strict_types=1);
require __DIR__ . '/_lib/bootstrap.php';

$method = lk_method('GET', 'POST');
if ($method === 'POST') {
    lk_require_csrf();
}
$user = lk_require_user();
$db = lk_db();

if ($method === 'POST') {
    [$type, $id] = lk_item(lk_body());
    $db->prepare('INSERT INTO `reads` (user_id, item_type, item_id, first_read_at, last_read_at)
                  VALUES (?, ?, ?, UTC_TIMESTAMP(), UTC_TIMESTAMP())
                  ON DUPLICATE KEY UPDATE last_read_at = UTC_TIMESTAMP()')
        ->execute([$user['id'], $type, $id]);
}

$st = $db->prepare('SELECT item_type, item_id, first_read_at, last_read_at FROM `reads` WHERE user_id = ? ORDER BY last_read_at DESC');
$st->execute([$user['id']]);
$list = [];
foreach ($st as $r) {
    $list[] = [
        'itemType' => $r['item_type'],
        'itemId' => $r['item_id'],
        'firstReadAt' => lk_iso($r['first_read_at']),
        'lastReadAt' => lk_iso($r['last_read_at']),
    ];
}
lk_ok(['reads' => $list]);
