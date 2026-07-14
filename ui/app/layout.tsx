import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KickGraph — Football Intelligence. Connected.",
  description:
    "A semantic knowledge graph platform for football intelligence. Powered by RDF, OWL, and SPARQL.",
  openGraph: {
    title: "KickGraph",
    description: "Football Intelligence. Connected.",
    siteName: "KickGraph",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="bg-background text-text-primary antialiased overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
