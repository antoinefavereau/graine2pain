import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    DO $$ BEGIN
      CREATE TYPE "public"."enum_projects_blocks_split_media_block_media_layout" AS ENUM('grid', 'mockup');
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    DO $$ BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'projects_blocks_split_media_block'
          AND column_name = 'media_layout'
      ) THEN
        ALTER TABLE "projects_blocks_split_media_block"
          ADD COLUMN "media_layout" "public"."enum_projects_blocks_split_media_block_media_layout" DEFAULT 'grid' NOT NULL;

        UPDATE "projects_blocks_split_media_block" b
        SET "media_layout" = 'mockup'
        WHERE (
          SELECT COUNT(*)
          FROM "projects_blocks_split_media_block_medias" m
          WHERE m."_parent_id" = b."id" AND m."_locale" = b."_locale"
        ) = 2;
      END IF;
    END $$;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "projects_blocks_split_media_block" DROP COLUMN IF EXISTS "media_layout";
    DROP TYPE IF EXISTS "public"."enum_projects_blocks_split_media_block_media_layout";
  `)
}
