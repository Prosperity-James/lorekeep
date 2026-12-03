<?php
// GET api/declassified.php — public log of declassify / amend / re-classify events, newest first.
declare(strict_types=1);
require __DIR__ . '/_lib/bootstrap.php';

lk_method('GET');
header('Cache-Control: no-cache');

$fields = lk_catalog()['fields'] ?? [];
$rows = lk_db()->query('SELECT id, entity_type, entity_id, field, action, value, created_at FROM override_log ORDER BY created_at DESC, id DESC LIMIT 200')->fetchAll();
$out = [];
foreach ($rows as $r) {
    if (!isset($fields[$r['entity_type']][$r['entity_id']][$r['field']])) {
        continue;
    }
    $out[] = [
        'id' => (int) $r['id'],
        'entityType' => $r['entity_type'],
        'entityId' => $r['entity_id'],
        'field' => $r['field'],
        'action' => $r['action'],
        'value' => $r['value'] === null ? null : json_decode($r['value'], true),
        'at' => lk_iso($r['created_at']),
    ];
}
lk_ok(['log' => $out]);
