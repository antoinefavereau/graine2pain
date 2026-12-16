import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "contact" (
      "id" serial PRIMARY KEY NOT NULL,
      "available" boolean DEFAULT true,
      "email" varchar DEFAULT 'cheveche.d.athena05@gmail.com' NOT NULL,
      "linkedin_url" varchar DEFAULT 'https://www.linkedin.com/in/athena-moreau',
      "updated_at" timestamp(3) with time zone,
      "created_at" timestamp(3) with time zone
    );

    CREATE TABLE IF NOT EXISTS "contact_locales" (
      "availability_label" varchar,
      "cv_id" integer,
      "id" serial PRIMARY KEY NOT NULL,
      "_locale" "_locales" NOT NULL,
      "_parent_id" integer NOT NULL
    );

    DO $$ BEGIN
      ALTER TABLE "contact_locales"
        ADD CONSTRAINT "contact_locales_cv_id_media_id_fk"
        FOREIGN KEY ("cv_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    DO $$ BEGIN
      ALTER TABLE "contact_locales"
        ADD CONSTRAINT "contact_locales_parent_id_fk"
        FOREIGN KEY ("_parent_id") REFERENCES "public"."contact"("id") ON DELETE cascade ON UPDATE no action;
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    CREATE INDEX IF NOT EXISTS "contact_cv_idx" ON "contact_locales" USING btree ("cv_id","_locale");
    CREATE UNIQUE INDEX IF NOT EXISTS "contact_locales_locale_parent_id_unique" ON "contact_locales" USING btree ("_locale","_parent_id");
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP TABLE IF EXISTS "contact_locales" CASCADE;
    DROP TABLE IF EXISTS "contact" CASCADE;
  `)
}
