import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Urbanist } from "next/font/google";
import "./globals.css";
import LenisProvider from "@/components/LenisProvider";
import { Analytics } from "@vercel/analytics/next";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages, getTranslations } from "next-intl/server";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const bricolageGrotesque = Bricolage_Grotesque({
  variable: "--font-bricolage-grotesque",
  subsets: ["latin"],
  display: "swap",
});

const urbanist = Urbanist({
  variable: "--font-urbanist",
  subsets: ["latin"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const [locale, t] = await Promise.all([
    getLocale(),
    getTranslations("About"),
  ]);
  const fullTitle = `${SITE_NAME} - Product Designer UX/UI`;
  const description = t("description");

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: fullTitle,
      template: `%s - ${SITE_NAME}`,
    },
    description,
    authors: [{ name: SITE_NAME, url: SITE_URL }],
    creator: SITE_NAME,
    openGraph: {
      type: "website",
      locale: locale === "en" ? "en_US" : "fr_FR",
      alternateLocale: locale === "en" ? ["fr_FR"] : ["en_US"],
      siteName: SITE_NAME,
      title: fullTitle,
      description,
      url: SITE_URL,
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#17181b",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <html
      lang={locale}
      className={`${bricolageGrotesque.variable} ${urbanist.variable}`}
    >
      <body className="antialiased">
        <NextIntlClientProvider messages={messages}>
          <LenisProvider>
            {children}
            <Analytics />
          </LenisProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
