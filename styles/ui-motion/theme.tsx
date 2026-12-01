// "ui-motion" style (styles/ui-motion/STYLE.md), recoloured into Elevate's brand.
import { fontFamily } from "../fonts";
import unb800 from "@fontsource/unbounded/files/unbounded-latin-800-normal.woff2";
import unb900 from "@fontsource/unbounded/files/unbounded-latin-900-normal.woff2";
import inter500 from "@fontsource/inter/files/inter-latin-500-normal.woff2";
import inter700 from "@fontsource/inter/files/inter-latin-700-normal.woff2";

export const UM_WIDE = fontFamily("UM Unbounded", [{ url: unb800, weight: "800" }, { url: unb900, weight: "900" }]);
export const UM_UI = fontFamily("UM Inter", [{ url: inter500, weight: "500" }, { url: inter700, weight: "700" }]);

export const UM = {
  bg: "#121216",
  glowCool: "#2A2D3A",
  glowPain: "#3A1418",
  white: "#FFFFFF",
  grey: "#8C8C96",
  card: "#222228",
  cardLine: "#34343C",
  pain: "#F52F39", // Elevate red
  good: "#3DCB8A", // payoff word, Showed cells
  booked: "#F5F3F0", // Elevate paper: a filled slot; red stays for pain only
  noShowCell: "#3B1A1F",
};
