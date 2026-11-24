-- ============================================================
-- CAT PREDICTOR AI — Database Schema
-- ============================================================

-- جدول العناصر الرسمية الثمانية
CREATE TABLE IF NOT EXISTS game_items (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug        TEXT NOT NULL UNIQUE,
  name_ar     TEXT NOT NULL,
  emoji       TEXT NOT NULL,
  color       TEXT NOT NULL,
  sort_order  INTEGER NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- جدول الجولات
CREATE TABLE IF NOT EXISTS rounds (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  round_number  INTEGER NOT NULL UNIQUE,
  item_slug     TEXT NOT NULL REFERENCES game_items(slug),
  notes         TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rounds_round_number ON rounds(round_number DESC);
CREATE INDEX IF NOT EXISTS idx_rounds_item_slug ON rounds(item_slug);
CREATE INDEX IF NOT EXISTS idx_rounds_created_at ON rounds(created_at DESC);

-- جدول التوقعات
CREATE TABLE IF NOT EXISTS predictions (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  target_round_number     INTEGER NOT NULL,
  created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  model_name              TEXT NOT NULL,
  model_version           TEXT NOT NULL,
  probability_distribution JSONB NOT NULL,
  ranked_items            JSONB NOT NULL,
  top_prediction          TEXT NOT NULL REFERENCES game_items(slug),
  confidence_score        NUMERIC(5,4) NOT NULL,
  confidence_level        TEXT NOT NULL CHECK (confidence_level IN ('low','medium','high')),
  training_data_count     INTEGER NOT NULL,
  parameters_snapshot     JSONB,
  status                  TEXT NOT NULL DEFAULT 'pending'
                          CHECK (status IN ('pending','hit','miss','invalidated')),
  evaluated_at            TIMESTAMPTZ,
  UNIQUE (target_round_number, model_name, model_version)
);

CREATE INDEX IF NOT EXISTS idx_predictions_target_round ON predictions(target_round_number);
CREATE INDEX IF NOT EXISTS idx_predictions_status ON predictions(status);
CREATE INDEX IF NOT EXISTS idx_predictions_created_at ON predictions(created_at DESC);

-- جدول نتائج تقييم التوقعات
CREATE TABLE IF NOT EXISTS prediction_results (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  prediction_id           UUID NOT NULL REFERENCES predictions(id) ON DELETE CASCADE,
  target_round_number     INTEGER NOT NULL,
  actual_item_slug        TEXT NOT NULL REFERENCES game_items(slug),
  is_hit                  BOOLEAN NOT NULL,
  predicted_probability   NUMERIC(5,4) NOT NULL,
  brier_score             NUMERIC(6,5),
  log_loss                NUMERIC(6,5),
  evaluated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (prediction_id)
);

CREATE INDEX IF NOT EXISTS idx_prediction_results_target ON prediction_results(target_round_number);

-- جدول أداء النماذج
CREATE TABLE IF NOT EXISTS model_performance (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  model_name              TEXT NOT NULL,
  model_version           TEXT NOT NULL,
  evaluated_predictions   INTEGER NOT NULL DEFAULT 0,
  hit_rate                NUMERIC(5,4) NOT NULL DEFAULT 0,
  top3_accuracy           NUMERIC(5,4) NOT NULL DEFAULT 0,
  avg_brier_score         NUMERIC(6,5),
  recent_performance      NUMERIC(5,4),
  created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (model_name, model_version)
);

-- جدول الإعدادات العامة
CREATE TABLE IF NOT EXISTS app_settings (
  setting_key    TEXT PRIMARY KEY,
  setting_value  JSONB NOT NULL,
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- دالة لتحديث updated_at تلقائياً
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers
DROP TRIGGER IF EXISTS trg_rounds_updated_at ON rounds;
CREATE TRIGGER trg_rounds_updated_at
  BEFORE UPDATE ON rounds
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_model_perf_updated_at ON model_performance;
CREATE TRIGGER trg_model_perf_updated_at
  BEFORE UPDATE ON model_performance
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_settings_updated_at ON app_settings;
CREATE TRIGGER trg_settings_updated_at
  BEFORE UPDATE ON app_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();