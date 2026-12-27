CREATE TABLE IF NOT EXISTS orders (
    id BIGSERIAL PRIMARY KEY,
    customer_name VARCHAR(100) NOT NULL,
    customer_phone VARCHAR(15) NOT NULL,
    pickup_address TEXT NOT NULL,
    delivery_address TEXT NOT NULL,
    delivery_latitude DECIMAL(10, 7),
    delivery_longitude DECIMAL(10, 7),
    order_status VARCHAR(30) NOT NULL DEFAULT 'PLACED',
    total_amount NUMERIC(10,2) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
-- Idempotency support
ALTER TABLE orders
ADD COLUMN IF NOT EXISTS idempotency_key VARCHAR(100);

CREATE UNIQUE INDEX IF NOT EXISTS
idx_orders_idempotency_key
ON orders(idempotency_key)
WHERE idempotency_key IS NOT NULL;

-- M3: Rider GPS Tracking
CREATE TABLE IF NOT EXISTS riders (
    id BIGSERIAL PRIMARY KEY,
    rider_name VARCHAR(100) NOT NULL,
    rider_phone VARCHAR(15) UNIQUE NOT NULL,
    is_online BOOLEAN DEFAULT FALSE,
    last_latitude DECIMAL(10, 7),
    last_longitude DECIMAL(10, 7),
    last_location_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- M1: User Authentication and Roles
CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(15) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'CUSTOMER'
        CHECK (role IN ('CUSTOMER', 'RIDER', 'ADMIN')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);