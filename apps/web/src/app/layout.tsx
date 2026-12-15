import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { DM_Sans, Geist_Mono, Instrument_Serif } from "next/font/google";
import { hasClerkPublishableKey } from "@/lib/clerk-config";
import "./globals.css";

const sans = DM_Sans({
  variable: "--font-dm",
  subsets: ["latin"],
});

const serif = Instrument_Serif({
  variable: "--font-editorial",
  subsets: ["latin"],
  weight: "400",
  style: "italic",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://aperture-financial-intelligence.local"),
  title: {
    default: "Aperture Financial Intelligence",
    template: "%s | Aperture Financial Intelligence",
  },
  description:
    "Explore global markets, review portfolio allocation and compare contribution scenarios in one financial research workspace.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const content = hasClerkPublishableKey() ? (
    <ClerkProvider
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
      localization={{
        signIn: { start: { title: "Sign in to Aperture" } },
        signUp: { start: { title: "Create your Aperture account" } },
      }}
      appearance={{
        elements: {
          rootBox: { maxWidth: "calc(100vw - 2rem)" },
          cardBox: { maxWidth: "calc(100vw - 2rem)" },
        },
        variables: {
          colorBackground: "#101a1b",
          colorForeground: "#f3f8f6",
          colorMutedForeground: "#b3c5c0",
          colorInput: "#081211",
          colorInputForeground: "#f3f8f6",
          colorPrimary: "#8cf5cd",
          colorPrimaryForeground: "#062019",
          colorNeutral: "#f3f8f6",
          fontFamily: "var(--font-dm), sans-serif",
          borderRadius: "0.65rem",
        },
      }}
    >
      {children}
    </ClerkProvider>
  ) : (
    children
  );

  return (
    <html
      lang="en"
      className={`${sans.variable} ${serif.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <a className="skip-link" href="#main-content">
          Skip to main content
        </a>
        {content}
      </body>
    </html>
  );
}
