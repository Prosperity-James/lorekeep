<?php
// POST api/logout.php — destroys the session on the server and expires the cookie.
declare(strict_types=1);
require __DIR__ . '/_lib/bootstrap.php';

lk_method('POST');
lk_require_csrf();
lk_destroy_session();
lk_ok(['signedOut' => true]);
