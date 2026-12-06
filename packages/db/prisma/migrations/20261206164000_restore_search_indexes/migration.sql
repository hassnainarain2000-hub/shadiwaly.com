-- Recreates the search indexes that Prisma proposed to drop when the two
-- factor columns were added to users. The trigger is unchanged.

CREATE INDEX IF NOT EXISTS profiles_search_vector_idx
  ON profiles USING GIN (search_vector);

CREATE INDEX IF NOT EXISTS profiles_display_name_trgm_idx
  ON profiles USING GIN (display_name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS profiles_city_trgm_idx
  ON profiles USING GIN (city gin_trgm_ops);
CREATE INDEX IF NOT EXISTS profiles_profession_trgm_idx
  ON profiles USING GIN (profession gin_trgm_ops);
