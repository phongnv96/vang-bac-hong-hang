-- =============================================
-- Bảng giá vàng theo ngày
-- =============================================
CREATE TABLE gold_prices (
  id         UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  date       DATE NOT NULL UNIQUE,
  prices     JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Index cho truy vấn theo ngày
CREATE INDEX idx_gold_prices_date ON gold_prices (date);

-- =============================================
-- Lịch sử mỗi lần lưu giá (append) — biểu đồ TV
-- =============================================
CREATE TABLE gold_price_snapshots (
  id           UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  recorded_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  prices       JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE INDEX idx_gold_price_snapshots_recorded_at ON gold_price_snapshots (recorded_at DESC);

-- =============================================
-- Cấu hình hiển thị TV (biểu đồ + luân phiên slide)
-- =============================================
CREATE TABLE tv_display_settings (
  id                  TEXT PRIMARY KEY DEFAULT 'default',
  chart_days          INTEGER NOT NULL DEFAULT 14,
  chart_row_index     INTEGER NOT NULL DEFAULT 0,
  chart_field         TEXT NOT NULL DEFAULT 'sell',
  slide_interval_sec  INTEGER NOT NULL DEFAULT 300,
  updated_at          TIMESTAMPTZ DEFAULT now()
);

INSERT INTO tv_display_settings (id) VALUES ('default')
ON CONFLICT (id) DO NOTHING;

-- =============================================
-- Bảng admin đăng nhập
-- =============================================
-- Tạo admin hoặc đổi mật khẩu: npm run admin:password -- <tên đăng nhập>
CREATE TABLE admins (
  id            UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  username      TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL -- scrypt, "muối:băm"
);

CREATE TABLE admin_sessions (
  token_hash TEXT PRIMARY KEY,
  admin_id   UUID NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL
);

-- =============================================
-- Sản phẩm. Các mã kind, material, audiences nằm ở src/configs/products.ts
-- =============================================
CREATE TABLE products (
  id            UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  code          INTEGER NOT NULL GENERATED ALWAYS AS IDENTITY UNIQUE, -- HH-012
  name          TEXT NOT NULL,
  kind          TEXT NOT NULL,
  material      TEXT NOT NULL,
  material_note TEXT NOT NULL DEFAULT '',
  audiences     TEXT[] NOT NULL,
  pricing       TEXT NOT NULL CHECK (pricing IN ('weight', 'fixed', 'ask')),
  stone         TEXT NOT NULL DEFAULT '',
  description   TEXT NOT NULL DEFAULT '',
  featured      BOOLEAN NOT NULL DEFAULT false,
  hidden        BOOLEAN NOT NULL DEFAULT false,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE product_sizes (
  id         UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  label      TEXT NOT NULL DEFAULT '', -- trống khi món chỉ có một cỡ
  quantity   INTEGER NOT NULL CHECK (quantity >= 0), -- không bao giờ gửi cho khách
  weight     NUMERIC(8, 3) CHECK (weight > 0), -- chỉ
  labour     BIGINT CHECK (labour >= 0),
  price      BIGINT CHECK (price > 0),
  position   INTEGER NOT NULL
);

CREATE INDEX idx_product_sizes_product ON product_sizes (product_id, position);

CREATE TABLE product_images (
  id         UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  url        TEXT NOT NULL,
  position   INTEGER NOT NULL
);

CREATE INDEX idx_product_images_product ON product_images (product_id, position);

-- Bộ sưu tập theo dịp; có ngày thì tự hiện và tự ẩn
CREATE TABLE collections (
  id         UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  slug       TEXT NOT NULL UNIQUE,
  name       TEXT NOT NULL,
  intro      TEXT NOT NULL DEFAULT '',
  cover_url  TEXT,
  starts_on  DATE,
  ends_on    DATE,
  builtin    BOOLEAN NOT NULL DEFAULT false, -- lối vào cố định của trang sản phẩm, không xóa được
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (ends_on >= starts_on)
);

INSERT INTO collections (slug, name, builtin) VALUES ('do-cuoi', 'Đồ cưới', true), ('qua-tang', 'Quà tặng', true);

CREATE TABLE collection_products (
  collection_id UUID NOT NULL REFERENCES collections(id) ON DELETE CASCADE,
  product_id    UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  PRIMARY KEY (collection_id, product_id)
);

CREATE INDEX idx_collection_products_product ON collection_products (product_id);

-- =============================================
-- Bảng Đơn Hàng / Đăng ký Tư vấn (Leads)
-- =============================================
CREATE TABLE orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  notes TEXT,
  status TEXT DEFAULT 'pending', -- pending, contacted, completed, cancelled
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- =============================================
-- Bảng Đánh giá (Reviews)
-- =============================================
CREATE TABLE reviews (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  author_name TEXT NOT NULL,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  content TEXT NOT NULL,
  is_approved BOOLEAN DEFAULT false, -- Admin must approve before showing
  created_at TIMESTAMPTZ DEFAULT now()
);

-- =============================================
-- Khách hàng đăng nhập (tài khoản nằm trong cores)
-- =============================================
CREATE TABLE customers (
  id         TEXT PRIMARY KEY, -- id người dùng do cores cấp
  phone      TEXT,             -- khách tự khai, CHƯA xác minh: không dùng để tự gắn giao dịch của cửa hàng
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE customer_transactions (
  id               UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_id      TEXT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  type             TEXT NOT NULL CHECK (type IN ('buy', 'sell')),
  gold_type        TEXT NOT NULL,
  quantity         NUMERIC(12, 2) NOT NULL CHECK (quantity > 0),
  unit_price       BIGINT NOT NULL CHECK (unit_price > 0),
  transaction_date DATE NOT NULL,
  source           TEXT NOT NULL DEFAULT 'self' CHECK (source IN ('store', 'self')),
  notes            TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_customer_transactions_customer ON customer_transactions (customer_id, transaction_date);
