-- SV Mart — V2: Currencies, Exchange Rates, Settings,
-- Audit Logs & Storage-Agnostic File Assets

CREATE TABLE currencies (
                            currency_code      CHAR(3)      PRIMARY KEY,
                            name               VARCHAR(60)  NOT NULL,
                            minor_unit_digits  SMALLINT     NOT NULL DEFAULT 2,
                            is_active          BOOLEAN      NOT NULL DEFAULT TRUE,
                            created_at         TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
                            created_by         BIGINT       REFERENCES users(user_id),
                            updated_at         TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
                            updated_by         BIGINT       REFERENCES users(user_id)
);

CREATE TABLE exchange_rates (
                                exchange_rate_id     BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                                public_id            UUID           NOT NULL UNIQUE DEFAULT gen_random_uuid(),
                                base_currency_code   CHAR(3)        NOT NULL REFERENCES currencies(currency_code),
                                quote_currency_code  CHAR(3)        NOT NULL REFERENCES currencies(currency_code),
                                rate                 NUMERIC(19,8)  NOT NULL CHECK (rate > 0),
                                effective_at         TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
                                created_at           TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
                                created_by           BIGINT         REFERENCES users(user_id),
                                CONSTRAINT chk_exchange_rate_diff_currency CHECK (base_currency_code <> quote_currency_code)
);

CREATE INDEX idx_exchange_rates_lookup
    ON exchange_rates(base_currency_code, quote_currency_code, effective_at DESC);

CREATE TABLE system_settings (
                                 setting_id     BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                                 public_id      UUID          NOT NULL UNIQUE DEFAULT gen_random_uuid(),
                                 setting_key    VARCHAR(120)  NOT NULL UNIQUE,
                                 setting_value  JSONB         NOT NULL,
                                 description    TEXT,
                                 created_at     TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
                                 created_by     BIGINT        REFERENCES users(user_id),
                                 updated_at     TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
                                 updated_by     BIGINT        REFERENCES users(user_id)
);

CREATE TABLE audit_logs (
                            audit_log_id   BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                            actor_user_id  BIGINT        REFERENCES users(user_id),
                            action         VARCHAR(100)  NOT NULL,
                            entity_type    VARCHAR(80)   NOT NULL,
                            entity_id      VARCHAR(80),
                            old_values     JSONB,
                            new_values     JSONB,
                            ip_address     INET,
                            created_at     TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_logs_actor_time
    ON audit_logs(actor_user_id, created_at DESC);

CREATE INDEX idx_audit_logs_entity_time
    ON audit_logs(entity_type, entity_id, created_at DESC);

CREATE TABLE file_assets (
                             file_asset_id      BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                             public_id          UUID          NOT NULL UNIQUE DEFAULT gen_random_uuid(),
                             storage_provider   VARCHAR(20)   NOT NULL CHECK (storage_provider IN ('LOCAL', 'S3', 'R2', 'MINIO')),
                             bucket_name        VARCHAR(100),
                             storage_key        VARCHAR(500)  NOT NULL UNIQUE,
                             original_filename  VARCHAR(255)  NOT NULL,
                             mime_type          VARCHAR(100)  NOT NULL,
                             file_size_bytes    BIGINT        NOT NULL CHECK (file_size_bytes > 0),
                             checksum_sha256    CHAR(64),
                             status             VARCHAR(20)   NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'ORPHANED', 'DELETED')),
                             created_at         TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
                             created_by         BIGINT        REFERENCES users(user_id),
                             updated_at         TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
                             updated_by         BIGINT        REFERENCES users(user_id)
);

-- ============================================================
-- Seed Default Currencies & Exchange Rate (USD -> KHR)
-- ============================================================
INSERT INTO currencies (currency_code, name, minor_unit_digits) VALUES
                                                                    ('USD', 'US Dollar', 2),
                                                                    ('KHR', 'Cambodian Riel', 0);

INSERT INTO exchange_rates (base_currency_code, quote_currency_code, rate) VALUES
    ('USD', 'KHR', 4100.00000000);

INSERT INTO system_settings (setting_key, setting_value, description) VALUES
                                                                          ('base_currency', '"USD"', 'Primary reporting currency'),
                                                                          ('cash_rounding_khr', '100', 'Nearest KHR rounding increment for cash payments');
