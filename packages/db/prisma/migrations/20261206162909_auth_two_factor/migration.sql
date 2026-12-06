-- Two factor authentication for admin accounts.
-- The search indexes (tsvector, pg_trgm) are created by the search_indexes
-- migration and are not touched here.

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "two_factor_enabled_at" TIMESTAMPTZ(3),
ADD COLUMN     "two_factor_secret" TEXT;
