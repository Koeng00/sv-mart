-- V2: Categories, Products, Suppliers, Stock Logs, Sales

CREATE TABLE categories (
    category_id     BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    public_id       UUID         NOT NULL UNIQUE DEFAULT gen_random_uuid(),
    name            VARCHAR(100) NOT NULL UNIQUE,
    description     VARCHAR(255),
    is_active       BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE suppliers (
    supplier_id     BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    public_id       UUID         NOT NULL UNIQUE DEFAULT gen_random_uuid(),
    name            VARCHAR(150) NOT NULL,
    contact_phone   VARCHAR(30),
    email           VARCHAR(120),
    is_active       BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE products (
    product_id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    public_id           UUID           NOT NULL UNIQUE DEFAULT gen_random_uuid(),
    category_id         BIGINT         NOT NULL REFERENCES categories(category_id) ON DELETE RESTRICT,
    sku                 VARCHAR(64)    NOT NULL UNIQUE,
    name                VARCHAR(150)   NOT NULL,
    unit_price          NUMERIC(12, 2) NOT NULL CHECK (unit_price >= 0),
    stock_qty           INT            NOT NULL DEFAULT 0 CHECK (stock_qty >= 0),
    low_stock_threshold INT            NOT NULL DEFAULT 5 CHECK (low_stock_threshold >= 0),
    is_active           BOOLEAN        NOT NULL DEFAULT TRUE,
    created_at          TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

CREATE TABLE stock_logs (
    stock_log_id    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    public_id       UUID        NOT NULL UNIQUE DEFAULT gen_random_uuid(),
    product_id      BIGINT      NOT NULL REFERENCES products(product_id) ON DELETE RESTRICT,
    supplier_id     BIGINT      REFERENCES suppliers(supplier_id) ON DELETE SET NULL,
    created_by      BIGINT      NOT NULL REFERENCES users(user_id) ON DELETE RESTRICT,
    change_qty      INT         NOT NULL CHECK (change_qty <> 0),
    type            VARCHAR(30) NOT NULL CHECK (type IN ('RESTOCK', 'SALE', 'ADJUSTMENT', 'RETURN')),
    note            VARCHAR(255),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE sales (
    sale_id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    public_id       UUID           NOT NULL UNIQUE DEFAULT gen_random_uuid(),
    invoice_number  VARCHAR(50)    NOT NULL UNIQUE,
    cashier_id      BIGINT         NOT NULL REFERENCES users(user_id) ON DELETE RESTRICT,
    subtotal        NUMERIC(12, 2) NOT NULL CHECK (subtotal >= 0),
    tax_amount      NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (tax_amount >= 0),
    total_amount    NUMERIC(12, 2) NOT NULL CHECK (total_amount >= 0),
    payment_method  VARCHAR(30)    NOT NULL CHECK (payment_method IN ('CASH', 'CARD', 'BAKONG_KHQR', 'STRIPE', 'ONLINE')),
    created_at      TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

CREATE TABLE sale_items (
    sale_item_id    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    sale_id         BIGINT         NOT NULL REFERENCES sales(sale_id) ON DELETE CASCADE,
    product_id      BIGINT         NOT NULL REFERENCES products(product_id) ON DELETE RESTRICT,
    quantity        INT            NOT NULL CHECK (quantity > 0),
    unit_price      NUMERIC(12, 2) NOT NULL CHECK (unit_price >= 0),
    line_total      NUMERIC(12, 2) NOT NULL CHECK (line_total >= 0)
);

-- Indexes
CREATE INDEX idx_products_category   ON products(category_id);
CREATE INDEX idx_products_name       ON products(name);
CREATE INDEX idx_stock_logs_product  ON stock_logs(product_id, created_at DESC);
CREATE INDEX idx_sales_created_at    ON sales(created_at DESC);
CREATE INDEX idx_sale_items_sale     ON sale_items(sale_id);