-- Search support for PostgreSQL full text and fuzzy matching (PRD Step 3 and Step 6).
-- These objects are outside Prisma's schema language. When you add a migration with
-- `prisma migrate dev --create-only`, review the SQL and keep this trigger and these
-- indexes.

CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS unaccent;

-- Keeps profiles.search_vector current on every insert and update.
CREATE OR REPLACE FUNCTION profiles_search_vector_refresh() RETURNS trigger AS $$
BEGIN
  NEW.search_vector :=
    setweight(to_tsvector('simple', coalesce(NEW.display_name, '')), 'A') ||
    setweight(to_tsvector('simple', coalesce(NEW.city, '')), 'B') ||
    setweight(to_tsvector('simple', coalesce(NEW.profession, '')), 'B') ||
    setweight(to_tsvector('simple', coalesce(NEW.mother_tongue, '')), 'C') ||
    setweight(to_tsvector('simple', coalesce(NEW.religion, '')), 'C') ||
    setweight(to_tsvector('simple', coalesce(NEW.sect, '')), 'C') ||
    setweight(to_tsvector('simple', coalesce(NEW.caste, '')), 'C') ||
    setweight(to_tsvector('simple', coalesce(NEW.education_level, '')), 'C') ||
    setweight(to_tsvector('simple', coalesce(NEW.education_detail, '')), 'C') ||
    setweight(to_tsvector('simple', coalesce(NEW.about, '')), 'D');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS profiles_search_vector_trigger ON profiles;

CREATE TRIGGER profiles_search_vector_trigger
BEFORE INSERT OR UPDATE ON profiles
FOR EACH ROW EXECUTE FUNCTION profiles_search_vector_refresh();

-- Backfill anything that already exists.
UPDATE profiles SET search_vector = search_vector;

CREATE INDEX IF NOT EXISTS profiles_search_vector_idx
  ON profiles USING GIN (search_vector);

-- Typo tolerance for the single search box. The operator class is qualified
-- because hosted databases keep some apps in a schema of their own, and the
-- migration connection only has that schema on its search_path.
CREATE INDEX IF NOT EXISTS profiles_display_name_trgm_idx
  ON profiles USING GIN (display_name public.gin_trgm_ops);
CREATE INDEX IF NOT EXISTS profiles_city_trgm_idx
  ON profiles USING GIN (city public.gin_trgm_ops);
CREATE INDEX IF NOT EXISTS profiles_profession_trgm_idx
  ON profiles USING GIN (profession public.gin_trgm_ops);
