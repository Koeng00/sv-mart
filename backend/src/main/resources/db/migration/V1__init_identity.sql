-- V1: Identity, RBAC (roles only), and Refresh Tokens

CREATE TABLE users (
    user_id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    public_id       UUID         NOT NULL UNIQUE DEFAULT gen_random_uuid(),
    username        VARCHAR(80)  NOT NULL UNIQUE,
    email           VARCHAR(255) UNIQUE,
    password_hash   VARCHAR(255) NOT NULL,
    full_name       VARCHAR(160) NOT NULL,
    phone           VARCHAR(30),
    is_active       BOOLEAN      NOT NULL DEFAULT TRUE,
    token_version   INTEGER      NOT NULL DEFAULT 1,
    last_login_at   TIMESTAMPTZ,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    created_by      BIGINT       REFERENCES users(user_id),
    updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_by      BIGINT       REFERENCES users(user_id)
);

CREATE TABLE roles (
    role_id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    public_id       UUID         NOT NULL UNIQUE DEFAULT gen_random_uuid(),
    code            VARCHAR(50)  NOT NULL UNIQUE, -- ADMIN, CASHIER
    name            VARCHAR(100) NOT NULL,
    description     TEXT,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    created_by      BIGINT       REFERENCES users(user_id),
    updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_by      BIGINT       REFERENCES users(user_id)
);

CREATE TABLE user_roles (
    user_id         BIGINT      NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    role_id         BIGINT      NOT NULL REFERENCES roles(role_id) ON DELETE RESTRICT,
    assigned_by     BIGINT      REFERENCES users(user_id),
    assigned_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, role_id)
);

CREATE TABLE refresh_tokens (
    refresh_token_id     BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    public_id            UUID         NOT NULL UNIQUE DEFAULT gen_random_uuid(),
    user_id              BIGINT       NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    token_family_id      UUID         NOT NULL,
    token_hash           VARCHAR(255) NOT NULL UNIQUE,
    replaced_by_token_id BIGINT       REFERENCES refresh_tokens(refresh_token_id),
    device_info          VARCHAR(255),
    ip_address           INET,
    expires_at           TIMESTAMPTZ  NOT NULL,
    revoked_at           TIMESTAMPTZ,
    revoked_by           BIGINT       REFERENCES users(user_id),
    revoked_reason       VARCHAR(60),
    created_at           TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_refresh_token_user_active
    ON refresh_tokens(user_id, expires_at)
    WHERE revoked_at IS NULL;

CREATE INDEX idx_refresh_token_family
    ON refresh_tokens(token_family_id);

-- Seed default roles
INSERT INTO roles (code, name, description) VALUES
    ('ADMIN',   'Administrator', 'Full system management access'),
    ('CASHIER', 'Cashier',       'POS sales, inventory read, and pickup handover');