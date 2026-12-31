-- Đổi bảng sản phẩm cũ (chưa từng dùng) sang cấu trúc mới, cho database tạo trước ngày 31/12/2026.
-- docker compose exec -T db psql -U honghang -v ON_ERROR_STOP=1 honghang < db/migrations/2026-12-31-products.sql
BEGIN;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM products) OR EXISTS (SELECT 1 FROM categories) THEN
    RAISE EXCEPTION 'Bảng products hoặc categories đang có dữ liệu, dừng lại để không mất.';
  END IF;
END $$;

DROP TABLE product_images;

-- Giữ bảng products: orders và reviews đang trỏ vào nó
ALTER TABLE products
  DROP COLUMN slug,
  DROP COLUMN category_id,
  DROP COLUMN material,
  DROP COLUMN weight,
  DROP COLUMN stone,
  DROP COLUMN description,
  DROP COLUMN base_price,
  DROP COLUMN is_active,
  ALTER COLUMN created_at SET NOT NULL,
  ALTER COLUMN updated_at SET NOT NULL,
  ADD COLUMN code INTEGER NOT NULL GENERATED ALWAYS AS IDENTITY UNIQUE,
  ADD COLUMN kind TEXT NOT NULL,
  ADD COLUMN material TEXT NOT NULL,
  ADD COLUMN material_note TEXT NOT NULL DEFAULT '',
  ADD COLUMN audiences TEXT[] NOT NULL,
  ADD COLUMN pricing TEXT NOT NULL CHECK (pricing IN ('weight', 'fixed', 'ask')),
  ADD COLUMN stone TEXT NOT NULL DEFAULT '',
  ADD COLUMN description TEXT NOT NULL DEFAULT '',
  ADD COLUMN featured BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN hidden BOOLEAN NOT NULL DEFAULT false;

DROP TABLE categories;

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

COMMIT;
