<?php
// GET  api/overrides.php  → every declassified field (public, no sign-in, no session)
// POST api/overrides.php  → author only
//      { action: "set",   entityType, entityId, field, value }
//      { action: "clear", entityType, entityId, field }        (re-classify)
// Only (entity, field) pairs listed in catalog.json — fields that are null in the
// archive's source data — can be written, and each value must match the field's shape.
declare(strict_types=1);
require __DIR__ . '/_lib/bootstrap.php';

$method = lk_method('GET', 'POST');

function lk_list_overrides(): array
{
    $rows = lk_db()->query('SELECT entity_type, entity_id, field, value, updated_at FROM field_overrides ORDER BY updated_at DESC, id DESC')->fetchAll();
    $fields = lk_catalog()['fields'] ?? [];
    $out = [];
    foreach ($rows as $r) {
        // Skip anything no longer classifiable (e.g. the author filled it into the source data since).
        if (!isset($fields[$r['entity_type']][$r['entity_id']][$r['field']])) {
            continue;
        }
        $out[] = [
            'entityType' => $r['entity_type'],
            'entityId' => $r['entity_id'],
            'field' => $r['field'],
            'value' => json_decode($r['value'], true),
            'updatedAt' => lk_iso($r['updated_at']),
        ];
    }
    return $out;
}

if ($method === 'GET') {
    header('Cache-Control: no-cache');
    lk_ok(['overrides' => lk_list_overrides()]);
}

lk_require_csrf();
$user = lk_require_author();
$body = lk_body();

$action = lk_str($body, 'action');
$entityType = lk_str($body, 'entityType');
$entityId = lk_str($body, 'entityId');
$field = lk_str($body, 'field');
$kind = lk_catalog()['fields'][$entityType][$entityId][$field] ?? null;
if (!in_array($action, ['set', 'clear'], true)) {
    lk_fail(422, 'invalid', 'Unknown action.');
}
if (!is_string($kind)) {
    lk_fail(422, 'unknown_field', 'That field is not classified in the archive, so it cannot be declassified here.');
}

/** Strip control characters (keep none) and trim. */
function lk_clean(mixed $v, int $max): ?string
{
    if (!is_string($v)) {
        return null;
    }
    $v = trim(preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $v) ?? '');
    if ($v === '' || mb_strlen($v) > $max) {
        return null;
    }
    return $v;
}

function lk_clean_list(mixed $v, int $maxItems, int $maxLen): ?array
{
    if (!is_array($v) || !array_is_list($v) || count($v) < 1 || count($v) > $maxItems) {
        return null;
    }
    $out = [];
    foreach ($v as $item) {
        $c = lk_clean($item, $maxLen);
        if ($c === null) {
            return null;
        }
        $out[] = $c;
    }
    return $out;
}

$db = lk_db();
$st = $db->prepare('SELECT id FROM field_overrides WHERE entity_type = ? AND entity_id = ? AND field = ?');
$st->execute([$entityType, $entityId, $field]);
$existing = $st->fetchColumn();

if ($action === 'clear') {
    if ($existing) {
        $db->beginTransaction();
        $db->prepare('DELETE FROM field_overrides WHERE id = ?')->execute([$existing]);
        $db->prepare("INSERT INTO override_log (entity_type, entity_id, field, action, value, user_id, created_at) VALUES (?, ?, ?, 'reclassified', NULL, ?, UTC_TIMESTAMP())")
            ->execute([$entityType, $entityId, $field, $user['id']]);
        $db->commit();
    }
    lk_ok(['overrides' => lk_list_overrides()]);
}

$raw = $body['value'] ?? null;
$value = match ($kind) {
    'text' => lk_clean($raw, 2000),
    'list' => lk_clean_list($raw, 40, 2000),
    'firstAppearance' => is_array($raw) && ($l = lk_clean($raw['label'] ?? null, 200)) !== null ? ['label' => $l] : null,
    'sequence' => is_array($raw)
        && ($t = lk_clean($raw['title'] ?? null, 200)) !== null
        && ($s = lk_clean_list($raw['steps'] ?? null, 20, 600)) !== null ? ['title' => $t, 'steps' => $s] : null,
    default => null,
};
if ($value === null) {
    $hint = match ($kind) {
        'text' => 'Enter 1–2000 characters.',
        'list' => 'Enter 1–40 lines, each up to 2000 characters.',
        'firstAppearance' => 'Enter where the subject first appears (up to 200 characters).',
        'sequence' => 'Enter a title and 1–20 steps.',
        default => 'Invalid value.',
    };
    lk_fail(422, 'invalid_value', $hint);
}

$json = json_encode($value, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
$db->beginTransaction();
$db->prepare('INSERT INTO field_overrides (entity_type, entity_id, field, value, updated_by, updated_at)
              VALUES (?, ?, ?, ?, ?, UTC_TIMESTAMP())
              ON DUPLICATE KEY UPDATE value = VALUES(value), updated_by = VALUES(updated_by), updated_at = UTC_TIMESTAMP()')
    ->execute([$entityType, $entityId, $field, $json, $user['id']]);
$db->prepare('INSERT INTO override_log (entity_type, entity_id, field, action, value, user_id, created_at) VALUES (?, ?, ?, ?, ?, ?, UTC_TIMESTAMP())')
    ->execute([$entityType, $entityId, $field, $existing ? 'amended' : 'declassified', $json, $user['id']]);
$db->commit();

lk_ok(['overrides' => lk_list_overrides()]);
