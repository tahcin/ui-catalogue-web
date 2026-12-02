import type { Metadata, Viewport } from "next";
import { Hedvig_Letters_Sans, Hedvig_Letters_Serif } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import "./globals.css";

const serif = Hedvig_Letters_Serif({ subsets: ["latin"], variable: "--font-serif", axes: ["opsz"] });
const sans = Hedvig_Letters_Sans({ subsets: ["latin"], weight: "400", variable: "--font-sans" });

export const metadata: Metadata = {
  title: "Commonplace",
  description: "Other people’s best interfaces, copied out, credited, and kept. 5,627 designs and 66,846 app screens.",
  icons: {
    icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%23F6F7F9'/%3E%3Ctext x='6' y='24' font-family='Georgia,serif' font-size='22' fill='%23111216'%3EC%3C/text%3E%3Ccircle cx='24' cy='15.5' r='2.4' fill='%232338E0'/%3E%3C/svg%3E",
  },
};

export const viewport: Viewport = { themeColor: "#f6f7f9" };

// Applies the chosen page colour before first paint.
const themeScript = `try{if(localStorage.getItem('cp.theme')==='dark')document.documentElement.dataset.theme='dark'}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
