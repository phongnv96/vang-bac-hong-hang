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
-- Bảng danh mục sản phẩm (Categories)
-- =============================================
CREATE TABLE categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- =============================================
-- Bảng sản phẩm (Products)
-- =============================================
CREATE TABLE products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  material TEXT,
  weight TEXT,
  stone TEXT,
  description TEXT,
  base_price NUMERIC, -- Giá tham khảo (Tùy chọn)
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Bảng lưu trữ hình ảnh sản phẩm (One-to-many)
CREATE TABLE product_images (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  is_primary BOOLEAN DEFAULT false,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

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
