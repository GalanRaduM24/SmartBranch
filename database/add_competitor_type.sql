-- Add type column to competitors table to distinguish branches from ATMs
ALTER TABLE competitors 
ADD COLUMN IF NOT EXISTS type VARCHAR(20) DEFAULT 'branch';

-- Add index for faster filtering by type
CREATE INDEX IF NOT EXISTS idx_competitors_type ON competitors(type);

-- Add comment
COMMENT ON COLUMN competitors.type IS 'Type of competitor location: branch or atm';
