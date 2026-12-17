ALTER TABLE inventory_items ADD COLUMN pack_size_or_form TEXT NOT NULL DEFAULT '';
ALTER TABLE inventory_items ADD COLUMN quantity_as_recorded TEXT NOT NULL DEFAULT '';
ALTER TABLE inventory_items ADD COLUMN expiry_mm_yyyy TEXT NOT NULL DEFAULT '';
ALTER TABLE inventory_items ADD COLUMN stock_status TEXT NOT NULL DEFAULT 'Unknown' CHECK (stock_status IN ('In stock','Out of stock','Unknown'));
ALTER TABLE inventory_items ADD COLUMN notes TEXT NOT NULL DEFAULT '';
