-- AlterTable
ALTER TABLE "Article" ADD COLUMN "favoritesCount" INTEGER NOT NULL DEFAULT 0;

-- Backfill the counter from the existing favorites relation
UPDATE "Article"
SET "favoritesCount" = favorites."count"
FROM (
    SELECT "A" AS "articleId", COUNT(*) AS "count"
    FROM "_UserFavorites"
    GROUP BY "A"
) AS favorites
WHERE "Article"."id" = favorites."articleId";
