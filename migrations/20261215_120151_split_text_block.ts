import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "projects_blocks_split_text_block" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "_path" text NOT NULL,
      "_locale" "_locales" NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "label" varchar,
      "title" varchar NOT NULL,
      "sub_title" varchar,
      "cta_label" varchar,
      "cta_url" varchar,
      "cta_icon_id" integer,
      "cta_note" varchar,
      "content" jsonb NOT NULL,
      "block_name" varchar
    );

    DO $$ BEGIN
      ALTER TABLE "projects_blocks_split_text_block"
        ADD CONSTRAINT "projects_blocks_split_text_block_cta_icon_id_media_id_fk"
        FOREIGN KEY ("cta_icon_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    DO $$ BEGIN
      ALTER TABLE "projects_blocks_split_text_block"
        ADD CONSTRAINT "projects_blocks_split_text_block_parent_id_fk"
        FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    CREATE INDEX IF NOT EXISTS "projects_blocks_split_text_block_order_idx" ON "projects_blocks_split_text_block" USING btree ("_order");
    CREATE INDEX IF NOT EXISTS "projects_blocks_split_text_block_parent_id_idx" ON "projects_blocks_split_text_block" USING btree ("_parent_id");
    CREATE INDEX IF NOT EXISTS "projects_blocks_split_text_block_path_idx" ON "projects_blocks_split_text_block" USING btree ("_path");
    CREATE INDEX IF NOT EXISTS "projects_blocks_split_text_block_locale_idx" ON "projects_blocks_split_text_block" USING btree ("_locale");
    CREATE INDEX IF NOT EXISTS "projects_blocks_split_text_block_cta_icon_idx" ON "projects_blocks_split_text_block" USING btree ("cta_icon_id");
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP TABLE IF EXISTS "projects_blocks_split_text_block" CASCADE;
  `)
}
