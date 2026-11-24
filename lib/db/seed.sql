-- ============================================================
-- إدخال العناصر الرسمية الثمانية
-- ============================================================

INSERT INTO game_items (slug, name_ar, emoji, color, sort_order) VALUES
  ('rooster', 'الديك',   '🐓', '#F59E0B', 1),
  ('corn',    'الذرة',   '🌽', '#EAB308', 2),
  ('tomato',  'الطماطم', '🍅', '#EF4444', 3),
  ('shrimp',  'الكنبري', '🦐', '#F97316', 4),
  ('sheep',   'الخاروف', '🐑', '#94A3B8', 5),
  ('carrot',  'الجزر',   '🥕', '#FB923C', 6),
  ('fish',    'السمك',   '🐟', '#3B82F6', 7),
  ('pepper',  'الفلفل',  '🌶️', '#22C55E', 8)
ON CONFLICT (slug) DO UPDATE SET
  name_ar = EXCLUDED.name_ar,
  emoji = EXCLUDED.emoji,
  color = EXCLUDED.color,
  sort_order = EXCLUDED.sort_order;

-- إعدادات افتراضية
INSERT INTO app_settings (setting_key, setting_value) VALUES
  ('default_model', '"ensemble"'::jsonb),
  ('historical_window', '100'::jsonb),
  ('recent_window', '10'::jsonb),
  ('confidence_threshold', '0.6'::jsonb)
ON CONFLICT (setting_key) DO NOTHING;