import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { resendAdapter } from "@payloadcms/email-resend";
import { s3Storage } from "@payloadcms/storage-s3";
import path from "path";
import { buildConfig } from "payload";
import { fileURLToPath } from "url";
import sharp from "sharp";

import { Users } from "./collections/Users";
import { Media } from "./collections/Media";
import { Tags } from "./collections/Tags";
import { InfoCard } from "./collections/InfoCard";
import { Recommandations } from "./collections/Recommandations";
import { Projects } from "./collections/Projects";
import { Contact } from "./globals/Contact";
import { translateEndpointHandler } from "./lib/ai/endpoint";

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

const ALIAS_SSL_MODES = new Set(["prefer", "require", "verify-ca"]);

/** Preserve current pg verify-full semantics without emitting pg-connection-string deprecation warnings. */
function normalizeDatabaseUrl(rawUrl: string): string {
  if (!rawUrl) return rawUrl;
  try {
    const parsed = new URL(rawUrl);
    const sslmode = parsed.searchParams.get("sslmode");
    const useLibpqCompat = parsed.searchParams.get("uselibpqcompat") === "true";
    if (!useLibpqCompat && sslmode && ALIAS_SSL_MODES.has(sslmode)) {
      parsed.searchParams.set("sslmode", "verify-full");
      return parsed.toString();
    }
  } catch {
    return rawUrl;
  }
  return rawUrl;
}

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  globals: [Contact],
  collections: [Users, Media, Tags, InfoCard, Recommandations, Projects],
  endpoints: [
    {
      path: "/translate",
      method: "post",
      handler: translateEndpointHandler,
    },
  ],
  localization: {
    locales: [
      {
        label: "Français",
        code: "fr",
      },
      {
        label: "English",
        code: "en",
      },
    ],
    defaultLocale: "fr",
    fallback: true,
  },
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || "",
  typescript: {
    outputFile: path.resolve(dirname, "payload-types.ts"),
  },
  db: postgresAdapter({
    pool: {
      connectionString: normalizeDatabaseUrl(process.env.DATABASE_URL || ""),
    },
  }),
  sharp,
  plugins: [
    s3Storage({
      collections: {
        media: true,
      },
      bucket: process.env.S3_BUCKET || "",
      config: {
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID || "",
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || "",
        },
        region: process.env.S3_REGION,
        endpoint: process.env.S3_ENDPOINT,
        forcePathStyle: true,
      },
    }),
  ],
  email: resendAdapter({
    defaultFromAddress: "onboarding@resend.dev",
    defaultFromName: "Portfolio Admin graine2pain",
    apiKey: process.env.RESEND_API_KEY || "",
  }),
});
