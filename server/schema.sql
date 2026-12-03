-- ─────────────────────────────────────────────────────────────
--  LOREKEEP — accounts schema (MySQL 5.7+ / MariaDB 10.4+)
--
--  Import into an EMPTY database, e.g.:
--    mysql -u root lorekeep < server/schema.sql
--  or phpMyAdmin / cPanel → phpMyAdmin → Import.
--  The app user only needs SELECT, INSERT, UPDATE, DELETE.
-- ─────────────────────────────────────────────────────────────

SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS users (
  id              INT UNSIGNED NOT NULL AUTO_INCREMENT,
  email           VARCHAR(254) NOT NULL,
  agent_name      VARCHAR(40)  NOT NULL,
  password_hash   VARCHAR(255) NOT NULL,
  role            ENUM('reader','author') NOT NULL DEFAULT 'reader',
  agent_code      VARCHAR(16)  NULL,
  created_at      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_login_at   DATETIME     NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email),
  UNIQUE KEY uq_users_agent_code (agent_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Failed sign-ins and sign-ups, for throttling. Old rows are pruned by the API.
CREATE TABLE IF NOT EXISTS login_attempts (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  kind          ENUM('login','register') NOT NULL DEFAULT 'login',
  email         VARCHAR(254) NOT NULL DEFAULT '',
  ip            VARCHAR(45)  NOT NULL,
  attempted_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_attempts_email_ip (kind, email, ip, attempted_at),
  KEY ix_attempts_ip (kind, ip, attempted_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS bookmarks (
  user_id     INT UNSIGNED NOT NULL,
  item_type   ENUM('character','universe','story') NOT NULL,
  item_id     VARCHAR(64)  NOT NULL,
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, item_type, item_id),
  CONSTRAINT fk_bookmarks_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `reads` (
  user_id        INT UNSIGNED NOT NULL,
  item_type      ENUM('character','universe','story') NOT NULL,
  item_id        VARCHAR(64)  NOT NULL,
  first_read_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_read_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, item_type, item_id),
  CONSTRAINT fk_reads_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS progress (
  user_id     INT UNSIGNED NOT NULL,
  last_route  VARCHAR(200) NOT NULL,
  updated_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id),
  CONSTRAINT fk_progress_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Fields the author has declassified from the archive's author mode.
-- `value` is JSON in the shape of the field (string, string[], or an object for
-- firstAppearance / sequence). Allowed (entity, field) pairs live in api/catalog.json.
CREATE TABLE IF NOT EXISTS field_overrides (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  entity_type  ENUM('character','universe') NOT NULL,
  entity_id    VARCHAR(64)  NOT NULL,
  field        VARCHAR(32)  NOT NULL,
  value        LONGTEXT     NOT NULL,
  updated_by   INT UNSIGNED NULL,
  updated_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_override (entity_type, entity_id, field),
  CONSTRAINT fk_override_user FOREIGN KEY (updated_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Every declassify / amend / re-classify, newest first on #/declassified.
CREATE TABLE IF NOT EXISTS override_log (
  id           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  entity_type  ENUM('character','universe') NOT NULL,
  entity_id    VARCHAR(64)  NOT NULL,
  field        VARCHAR(32)  NOT NULL,
  action       ENUM('declassified','amended','reclassified') NOT NULL,
  value        LONGTEXT     NULL,
  user_id      INT UNSIGNED NULL,
  created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_log_created (created_at),
  CONSTRAINT fk_log_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
