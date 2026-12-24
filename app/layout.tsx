import { ThemeProvider } from "next-themes";
import "./globals.css";

export const metadata = {
  title: "william wu",
  description: "william wu · uc berkeley",
  icons: {
    icon: [
      { url: "/wu-light.svg", media: "(prefers-color-scheme: light)" },
      { url: "/wu-dark.svg", media: "(prefers-color-scheme: dark)" },
    ],
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body id="top" className="bg-paper text-ink leading-[1.55] motion-safe:transition-colors duration-300">
        <ThemeProvider attribute="data-theme" defaultTheme="system">
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
