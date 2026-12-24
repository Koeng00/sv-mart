-- V3: Online Pickup Orders, Order Items, and Payment Transactions

CREATE TABLE pickup_orders (
    pickup_order_id  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    public_id        UUID           NOT NULL UNIQUE DEFAULT gen_random_uuid(),
    order_code       VARCHAR(32)    NOT NULL UNIQUE,
    pickup_pin_hash  VARCHAR(255)   NOT NULL,
    fulfillment_type VARCHAR(30)    NOT NULL DEFAULT 'PICKUP'
                     CHECK (fulfillment_type IN ('PICKUP')),
    status           VARCHAR(30)    NOT NULL DEFAULT 'PENDING'
                     CHECK (status IN ('PENDING', 'READY', 'COMPLETED', 'CANCELLED', 'EXPIRED')),
    payment_status   VARCHAR(30)    NOT NULL DEFAULT 'UNPAID'
                     CHECK (payment_status IN ('UNPAID', 'PAID', 'REFUNDED')),
    customer_name    VARCHAR(100)   NOT NULL,
    customer_phone   VARCHAR(30)    NOT NULL,
    customer_email   VARCHAR(120),
    subtotal         NUMERIC(12, 2) NOT NULL CHECK (subtotal >= 0),
    tax_amount       NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (tax_amount >= 0),
    total_amount     NUMERIC(12, 2) NOT NULL CHECK (total_amount >= 0),
    reserved_until   TIMESTAMPTZ    NOT NULL,
    handled_by       BIGINT         REFERENCES users(user_id) ON DELETE SET NULL,
    sale_id          BIGINT         REFERENCES sales(sale_id) ON DELETE SET NULL,
    created_at       TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
    updated_at       TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

CREATE TABLE order_items (
    order_item_id   BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    pickup_order_id BIGINT         NOT NULL REFERENCES pickup_orders(pickup_order_id) ON DELETE CASCADE,
    product_id      BIGINT         NOT NULL REFERENCES products(product_id) ON DELETE RESTRICT,
    quantity        INT            NOT NULL CHECK (quantity > 0),
    unit_price      NUMERIC(12, 2) NOT NULL CHECK (unit_price >= 0),
    line_total      NUMERIC(12, 2) NOT NULL CHECK (line_total >= 0)
);

-- Supports both pay-at-pickup and online gateways (Stripe / Bakong KHQR)
CREATE TABLE payment_transactions (
    payment_transaction_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    public_id              UUID           NOT NULL UNIQUE DEFAULT gen_random_uuid(),
    pickup_order_id        BIGINT         REFERENCES pickup_orders(pickup_order_id) ON DELETE RESTRICT,
    sale_id                BIGINT         REFERENCES sales(sale_id) ON DELETE RESTRICT,
    provider               VARCHAR(30)    NOT NULL CHECK (provider IN ('CASH', 'CARD', 'BAKONG_KHQR', 'STRIPE')),
    external_reference     VARCHAR(120)   UNIQUE, -- Stripe PaymentIntent ID or KHQR MD5/tx hash
    amount                 NUMERIC(12, 2) NOT NULL CHECK (amount >= 0),
    currency               VARCHAR(3)     NOT NULL DEFAULT 'USD',
    status                 VARCHAR(30)    NOT NULL DEFAULT 'PENDING'
                           CHECK (status IN ('PENDING', 'PAID', 'FAILED', 'REFUNDED')),
    paid_at                TIMESTAMPTZ,
    created_at             TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
    updated_at             TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
    CHECK (pickup_order_id IS NOT NULL OR sale_id IS NOT NULL)
);

-- Indexes
CREATE INDEX idx_pickup_orders_status ON pickup_orders(status, reserved_until);
CREATE INDEX idx_pickup_orders_phone  ON pickup_orders(customer_phone);
CREATE INDEX idx_order_items_order    ON order_items(pickup_order_id);
CREATE INDEX idx_payment_tx_order     ON payment_transactions(pickup_order_id);
CREATE INDEX idx_payment_tx_status    ON payment_transactions(status, created_at DESC);