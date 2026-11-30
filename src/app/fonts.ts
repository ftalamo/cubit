import localFont from "next/font/local";

// Nunito (SIL OFL) self-hosted from the @fontsource package: no request to external font CDNs,
// neither at build time nor at runtime. See docs/DECISIONS.md.
export const nunito = localFont({
  src: "../../node_modules/@fontsource-variable/nunito/files/nunito-latin-wght-normal.woff2",
  weight: "200 1000",
  style: "normal",
  display: "swap",
  variable: "--font-nunito",
});
