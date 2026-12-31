import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hola soy una app sin nombre :b",
  description:
    "Pega una canción de Spotify y recibe una lección de inglés con vocabulario, phrasal verbs, gramática y un quiz interactivo.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="min-h-screen antialiased selection:bg-emerald-500/30 selection:text-emerald-200">
        {children}
      </body>
    </html>
  );
}
