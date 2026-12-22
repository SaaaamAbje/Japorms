import { COLORS, type Category, type ColorName } from "@/types";

// Simple original flat illustrations standing in for product photography.
const SHAPES: Record<Category, { body: string; detail: string }> = {
  Shoes: { body: "M18 66 C18 54 22 44 28 42 L40 46 C46 48 52 40 56 40 C62 50 74 54 84 57 C90 59 92 64 91 69 L20 70 Z", detail: "M19 64 L91 64 M47 46 L53 52 M52 43 L59 49" },
  "T-shirts": { body: "M36 20 L43 17 C46 24 54 24 57 17 L64 20 L84 33 L76 46 L68 41 L68 84 L32 84 L32 41 L24 46 L16 33 Z", detail: "M43 17 C45 27 55 27 57 17" },
  Shirts: { body: "M36 19 L44 16 L50 21 L56 16 L64 19 L76 27 L84 66 L75 69 L68 44 L68 84 L32 84 L32 44 L25 69 L16 66 L24 27 Z", detail: "M44 16 L41 27 L50 21 L59 27 L56 16 M50 21 L50 84" },
  Shorts: { body: "M30 30 L70 30 L77 68 L56 71 L50 48 L44 71 L23 68 Z", detail: "M31 36 L69 36 M50 36 L50 48" },
  Jeans: { body: "M33 14 L67 14 L72 86 L57 87 L50 39 L43 87 L28 86 Z", detail: "M33 20 L67 20 M50 20 L50 39 M35 20 C36 27 40 29 44 29 M65 20 C64 27 60 29 56 29" },
  Trousers: { body: "M34 14 L66 14 L69 87 L55 87 L50 37 L45 87 L31 87 Z", detail: "M34 20 L66 20 M41 24 L38 85 M59 24 L62 85" },
  Sweatshirts: { body: "M36 21 L43 18 C46 24 54 24 57 18 L64 21 L75 29 L86 74 L76 77 L68 48 L68 82 L32 82 L32 48 L24 77 L14 74 L25 29 Z", detail: "M43 18 C45 28 55 28 57 18 M32 76 L68 76 M15 69 L25 72 M85 69 L75 72" },
  Hoodies: { body: "M38 24 C36 6 64 6 62 24 L75 31 L86 75 L76 78 L68 50 L68 83 L32 83 L32 50 L24 78 L14 75 L25 31 Z", detail: "M38 24 C42 34 58 34 62 24 M46 32 L45 46 M54 32 L55 46 M39 76 L42 62 L58 62 L61 76" },
  Jackets: { body: "M37 18 L45 15 L55 15 L63 18 L76 27 L85 74 L75 77 L68 46 L69 83 L31 83 L32 46 L25 77 L15 74 L24 27 Z", detail: "M45 15 L50 30 L55 15 M50 30 L50 83 M37 60 L43 68 M63 60 L57 68" },
  Accessories: { body: "M24 58 C24 26 70 26 72 58 L90 66 C80 72 64 66 52 66 L24 66 Z", detail: "M48 35 C40 42 38 54 39 66 M48 35 C58 42 62 54 62 66 M48 35 L48 32" },
};

export function GarmentArt({ category, color, label }: { category: Category; color: ColorName; label?: string }) {
  const shape = SHAPES[category];
  const dark = ["Black", "Navy", "Burgundy", "Brown", "Olive"].includes(color);
  return (
    <svg viewBox="0 0 100 100" className="size-full" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <path d={shape.body} fill={COLORS[color]} stroke="#00000030" strokeWidth="0.6" strokeLinejoin="round" />
      <path d={shape.detail} fill="none" stroke={dark ? "#ffffff55" : "#00000040"} strokeWidth="0.7" strokeLinecap="round" />
    </svg>
  );
}
