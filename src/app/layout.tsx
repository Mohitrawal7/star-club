import { AntdRegistry } from "@ant-design/nextjs-registry";
import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import "@fontsource-variable/inter";
import "@fontsource/noto-sans-devanagari/400.css";
import "@fontsource/noto-sans-devanagari/600.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "./globals.css";
import PageTransition from "@/components/motion/PageTransition";
import RevealController from "@/components/motion/RevealController";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import ThemeProvider from "@/components/ThemeProvider";
import { club, getSettings } from "@/content";
import HideOnAdmin from "@/components/HideOnAdmin";
import { showSamples, siteLaunched, siteUrl } from "@/lib/flags";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${club.name} | Gobaraiya, Kanchanpur`, template: `%s | ${club.name}` },
  description: "Official website of Star Club, Gobaraiya, Kanchanpur: sports, creative activities, volunteer work, festivals, picnics, photos and notices.",
  openGraph: { siteName: club.name, type: "website" },
  robots: siteLaunched ? undefined : { index: false, follow: false },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const settings = await getSettings();
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <AntdRegistry>
          <ThemeProvider>
            <HideOnAdmin><a href="#main" className="skip-link">Skip to content</a></HideOnAdmin>
            {showSamples && (
              <HideOnAdmin><p className="sample-banner">Preview: items marked “Sample” are not real.</p></HideOnAdmin>
            )}
            <SiteHeader />
            <main id="main"><PageTransition>{children}</PageTransition></main>
            <RevealController />
            <HideOnAdmin><SiteFooter settings={settings} /></HideOnAdmin>
          </ThemeProvider>
        </AntdRegistry>
      <Analytics />
      </body>
    </html>
  );
}
