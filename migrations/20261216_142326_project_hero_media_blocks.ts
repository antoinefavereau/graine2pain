import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "projects_blocks_single_image" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "_path" text NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "image_id" integer NOT NULL,
      "block_name" varchar
    );

    CREATE TABLE IF NOT EXISTS "projects_blocks_laptop_mockup" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "_path" text NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "image_id" integer NOT NULL,
      "block_name" varchar
    );

    CREATE TABLE IF NOT EXISTS "projects_blocks_phone_mockups" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "_path" text NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "left_image_id" integer NOT NULL,
      "center_image_id" integer NOT NULL,
      "right_image_id" integer NOT NULL,
      "block_name" varchar
    );

    DO $$ BEGIN
      ALTER TABLE "projects_blocks_single_image"
        ADD CONSTRAINT "projects_blocks_single_image_image_id_media_id_fk"
        FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    DO $$ BEGIN
      ALTER TABLE "projects_blocks_single_image"
        ADD CONSTRAINT "projects_blocks_single_image_parent_id_fk"
        FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    DO $$ BEGIN
      ALTER TABLE "projects_blocks_laptop_mockup"
        ADD CONSTRAINT "projects_blocks_laptop_mockup_image_id_media_id_fk"
        FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    DO $$ BEGIN
      ALTER TABLE "projects_blocks_laptop_mockup"
        ADD CONSTRAINT "projects_blocks_laptop_mockup_parent_id_fk"
        FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    DO $$ BEGIN
      ALTER TABLE "projects_blocks_phone_mockups"
        ADD CONSTRAINT "projects_blocks_phone_mockups_left_image_id_media_id_fk"
        FOREIGN KEY ("left_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    DO $$ BEGIN
      ALTER TABLE "projects_blocks_phone_mockups"
        ADD CONSTRAINT "projects_blocks_phone_mockups_center_image_id_media_id_fk"
        FOREIGN KEY ("center_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    DO $$ BEGIN
      ALTER TABLE "projects_blocks_phone_mockups"
        ADD CONSTRAINT "projects_blocks_phone_mockups_right_image_id_media_id_fk"
        FOREIGN KEY ("right_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    DO $$ BEGIN
      ALTER TABLE "projects_blocks_phone_mockups"
        ADD CONSTRAINT "projects_blocks_phone_mockups_parent_id_fk"
        FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    CREATE INDEX IF NOT EXISTS "projects_blocks_single_image_order_idx" ON "projects_blocks_single_image" USING btree ("_order");
    CREATE INDEX IF NOT EXISTS "projects_blocks_single_image_parent_id_idx" ON "projects_blocks_single_image" USING btree ("_parent_id");
    CREATE INDEX IF NOT EXISTS "projects_blocks_single_image_path_idx" ON "projects_blocks_single_image" USING btree ("_path");
    CREATE INDEX IF NOT EXISTS "projects_blocks_single_image_image_idx" ON "projects_blocks_single_image" USING btree ("image_id");

    CREATE INDEX IF NOT EXISTS "projects_blocks_laptop_mockup_order_idx" ON "projects_blocks_laptop_mockup" USING btree ("_order");
    CREATE INDEX IF NOT EXISTS "projects_blocks_laptop_mockup_parent_id_idx" ON "projects_blocks_laptop_mockup" USING btree ("_parent_id");
    CREATE INDEX IF NOT EXISTS "projects_blocks_laptop_mockup_path_idx" ON "projects_blocks_laptop_mockup" USING btree ("_path");
    CREATE INDEX IF NOT EXISTS "projects_blocks_laptop_mockup_image_idx" ON "projects_blocks_laptop_mockup" USING btree ("image_id");

    CREATE INDEX IF NOT EXISTS "projects_blocks_phone_mockups_order_idx" ON "projects_blocks_phone_mockups" USING btree ("_order");
    CREATE INDEX IF NOT EXISTS "projects_blocks_phone_mockups_parent_id_idx" ON "projects_blocks_phone_mockups" USING btree ("_parent_id");
    CREATE INDEX IF NOT EXISTS "projects_blocks_phone_mockups_path_idx" ON "projects_blocks_phone_mockups" USING btree ("_path");
    CREATE INDEX IF NOT EXISTS "projects_blocks_phone_mockups_left_image_idx" ON "projects_blocks_phone_mockups" USING btree ("left_image_id");
    CREATE INDEX IF NOT EXISTS "projects_blocks_phone_mockups_center_image_idx" ON "projects_blocks_phone_mockups" USING btree ("center_image_id");
    CREATE INDEX IF NOT EXISTS "projects_blocks_phone_mockups_right_image_idx" ON "projects_blocks_phone_mockups" USING btree ("right_image_id");

    DO $$ BEGIN
      IF EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'public' AND table_name = 'projects_images'
      ) THEN
        WITH ranked AS (
          SELECT
            "_parent_id",
            "image_id",
            ROW_NUMBER() OVER (PARTITION BY "_parent_id" ORDER BY "_order" ASC) AS rn,
            COUNT(*) OVER (PARTITION BY "_parent_id") AS total
          FROM "projects_images"
        )
        INSERT INTO "projects_blocks_single_image" ("_order", "_parent_id", "_path", "id", "image_id")
        SELECT 1, "_parent_id", 'heroMedia', 'migrated-single-' || "_parent_id", "image_id"
        FROM ranked
        WHERE total < 3 AND rn = 1
        ON CONFLICT ("id") DO NOTHING;

        WITH ranked AS (
          SELECT
            "_parent_id",
            "image_id",
            ROW_NUMBER() OVER (PARTITION BY "_parent_id" ORDER BY "_order" ASC) AS rn,
            COUNT(*) OVER (PARTITION BY "_parent_id") AS total
          FROM "projects_images"
        )
        INSERT INTO "projects_blocks_phone_mockups" (
          "_order",
          "_parent_id",
          "_path",
          "id",
          "left_image_id",
          "center_image_id",
          "right_image_id"
        )
        SELECT
          1,
          "_parent_id",
          'heroMedia',
          'migrated-phones-' || "_parent_id",
          MAX(CASE WHEN rn = 1 THEN "image_id" END),
          MAX(CASE WHEN rn = 2 THEN "image_id" END),
          MAX(CASE WHEN rn = 3 THEN "image_id" END)
        FROM ranked
        WHERE total >= 3 AND rn <= 3
        GROUP BY "_parent_id"
        ON CONFLICT ("id") DO NOTHING;
      END IF;
    END $$;

    DROP TABLE IF EXISTS "projects_images" CASCADE;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "projects_images" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "image_id" integer NOT NULL
    );

    DO $$ BEGIN
      ALTER TABLE "projects_images"
        ADD CONSTRAINT "projects_images_image_id_media_id_fk"
        FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    DO $$ BEGIN
      ALTER TABLE "projects_images"
        ADD CONSTRAINT "projects_images_parent_id_fk"
        FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    CREATE INDEX IF NOT EXISTS "projects_images_order_idx" ON "projects_images" USING btree ("_order");
    CREATE INDEX IF NOT EXISTS "projects_images_parent_id_idx" ON "projects_images" USING btree ("_parent_id");
    CREATE INDEX IF NOT EXISTS "projects_images_image_idx" ON "projects_images" USING btree ("image_id");

    DROP TABLE IF EXISTS "projects_blocks_single_image" CASCADE;
    DROP TABLE IF EXISTS "projects_blocks_laptop_mockup" CASCADE;
    DROP TABLE IF EXISTS "projects_blocks_phone_mockups" CASCADE;
  `)
}
