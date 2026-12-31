import { Montserrat, Playfair_Display, Roboto_Condensed } from "next/font/google";

/* The TV board keeps the faces it was laid out with; only its own page loads them. */

const playfair = Playfair_Display({
  subsets: ["latin", "vietnamese"],
  weight: ["700", "900"],
  variable: "--font-playfair",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

/** Numbers of the chart, see public/scripts/bang-gia-vang-tv.js */
const robotoCondensed = Roboto_Condensed({
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "700"],
  variable: "--font-roboto-condensed",
  display: "swap",
});

export default function TvLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${montserrat.className} ${playfair.variable} ${robotoCondensed.variable} font-normal not-italic [font-size-adjust:none]`}>
      {children}
    </div>
  );
}
