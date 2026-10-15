import { useState, useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import "./Dashboard.css";
import supplies from "../../data/bws_supplies.json";

type ColorOption = {
  id: string;
  label: string;
  colors: string[];
  count: number;
  target?: number;
  school?: boolean;
  hs?: boolean;
};

type ChecklistItem = { id: string; text: string; done: boolean };

const DESIGNS = [
  { id: "axolotl",    name: "Axolotl",           beads: 114, cost: 1.21, fairPrice: 5, etsyPrice: 9, target: 20 },
  { id: "lobster",    name: "Lobster",            beads: 96,  cost: 1.04, fairPrice: 5, etsyPrice: 8, target: 15 },
  { id: "fish",       name: "Fish",               beads: 87,  cost: 0.96, fairPrice: 5, etsyPrice: 7, target: 20 },
  { id: "platypus",   name: "Platypus",           beads: 85,  cost: 0.95, fairPrice: 5, etsyPrice: 8, target: 15 },
  { id: "alligator",  name: "Alligator",          beads: 76,  cost: 0.87, fairPrice: 4, etsyPrice: 7, target: 20 },
  { id: "santa",      name: "Santa",              beads: 70,  cost: 0.81, fairPrice: 4, etsyPrice: 7, target: 20 },
  { id: "gecko",      name: "Gecko",              beads: 60,  cost: 0.72, fairPrice: 5, etsyPrice: 5,  target: 40 },
  { id: "dragonfly",  name: "Dragonfly",          beads: 57,  cost: 0.70, fairPrice: 4, etsyPrice: 6,  target: 15 },
  { id: "star_lg",    name: "Studley Star (lg)",  beads: 55,  cost: 0.68, fairPrice: 5, etsyPrice: 5,  target: 15 },
  { id: "ladybug",    name: "Ladybug",            beads: 52,  cost: 0.65, fairPrice: 3, etsyPrice: 5,  target: 15 },
  { id: "snowflake",  name: "Snowflake",          beads: 48,  cost: 0.62, fairPrice: 3, etsyPrice: 5,  target: 20 },
  { id: "xmas_tree",  name: "Christmas Tree",     beads: 44,  cost: 0.58, fairPrice: 3, etsyPrice: 5,  target: 25 },
  { id: "flower",     name: "Flower Chain",       beads: 42,  cost: 0.56, fairPrice: 3, etsyPrice: 5,  target: 15 },
  { id: "crayon",     name: "Crayon",             beads: 33,  cost: 0.48, fairPrice: 3, etsyPrice: 5,  target: 30 },
  { id: "ice_cream",  name: "Ice Cream Cone",     beads: 32,  cost: 0.48, fairPrice: 3, etsyPrice: 5,  target: 15 },
  { id: "star_sm",    name: "Studley Star (sm)",  beads: 25,  cost: 0.41, fairPrice: 3, etsyPrice: 4,  target: 20 },
];

const COLOR_HEX: Record<string, string> = {
  "Dk Blue": "#2b6cb0",  "Lt Blue": "#63b3ed",   "Yellow": "#ecc94b",
  "Red": "#e53e3e",      "Orange": "#ed8936",     "Lt Green": "#68d391",
  "Dk Green": "#276749", "Black": "#1a202c",      "Lt Pink": "#f687b3",
  "Dk Purple": "#6b46c1","Lt Purple": "#9f7aea",  "White": "#e2e8f0",
  "Brown": "#92400e",    "Dk Pink": "#d53f8c",    "Turquoise": "#38b2ac",
  "Strawberry": "#fca5a5","Chocolate": "#6b3a2a", "Vanilla": "#fef3c7",
  "Gold": "#d4a017",     "Silver": "#94a3b8",
};

const DEFAULT_GECKO_COLORS: ColorOption[] = [
  { id: "dkblue_yellow",  label: "Dk Blue / Yellow",  colors: ["Dk Blue","Yellow"],  count: 18, target: 8,  school: true },
  { id: "red_white",      label: "Red / White",        colors: ["Red","White"],       count: 1,  target: 15, hs: true },
  { id: "black_gold",     label: "Black / Gold",       colors: ["Black","Gold"],      count: 0,  target: 4 },
  { id: "black_silver",   label: "Black / Silver",     colors: ["Black","Silver"],    count: 0,  target: 4 },
  { id: "red_black",      label: "Red / Black",        colors: ["Red","Black"],       count: 1,  target: 3 },
  { id: "red_orange",     label: "Red / Orange",       colors: ["Red","Orange"],      count: 1,  target: 2 },
  { id: "red_ltpink",     label: "Red / Lt Pink",      colors: ["Red","Lt Pink"],        count: 1,  target: 2 },
  { id: "red_yellow",     label: "Red / Yellow",       colors: ["Red","Yellow"],      count: 1,  target: 2 },
  { id: "orange_red",     label: "Orange / Red",       colors: ["Orange","Red"],      count: 1,  target: 1 },
  { id: "red_ltgreen",    label: "Red / Lt Green",     colors: ["Red","Lt Green"],    count: 1,  target: 1 },
  { id: "red_dkpurple",   label: "Red / Dk Purple",    colors: ["Red","Dk Purple"],   count: 1,  target: 1 },
  { id: "red_dkblue",     label: "Red / Dk Blue",      colors: ["Red","Dk Blue"],     count: 1,  target: 1 },
  { id: "red_ltblue",     label: "Red / Lt Blue",      colors: ["Red","Lt Blue"],     count: 1,  target: 1 },
  { id: "red_dkgreen",    label: "Red / Dk Green",     colors: ["Red","Dk Green"],    count: 1,  target: 1 },
  { id: "dkblue_ltblue",  label: "Dk Blue / Lt Blue",  colors: ["Dk Blue","Lt Blue"], count: 1,  target: 1 },
  { id: "white_red",      label: "White / Red",        colors: ["White","Red"],       count: 1,  target: 1 },
  { id: "white_orange",   label: "White / Orange",     colors: ["White","Orange"],    count: 1,  target: 1 },
  { id: "white_yellow",   label: "White / Yellow",     colors: ["White","Yellow"],    count: 1,  target: 1 },
  { id: "white_ltgreen",  label: "White / Lt Green",   colors: ["White","Lt Green"],  count: 1,  target: 1 },
  { id: "white_dkgreen",  label: "White / Dk Green",   colors: ["White","Dk Green"],  count: 1,  target: 1 },
  { id: "white_ltblue",   label: "White / Lt Blue",    colors: ["White","Lt Blue"],   count: 1,  target: 1 },
  { id: "white_dkpurple", label: "White / Dk Purple",  colors: ["White","Dk Purple"], count: 1,  target: 1 },
  { id: "white_black",    label: "White / Black",      colors: ["White","Black"],     count: 1,  target: 1 },
];

const DEFAULT_CRAYON_COLORS: ColorOption[] = [
  { id: "red",       label: "Red",       colors: ["Red"],       count: 3, target: 3 },
  { id: "orange",    label: "Orange",    colors: ["Orange"],    count: 3, target: 3 },
  { id: "yellow",    label: "Yellow",    colors: ["Yellow"],    count: 1, target: 3 },
  { id: "lt_pink",   label: "Lt Pink",   colors: ["Lt Pink"],   count: 3, target: 3 },
  { id: "dk_pink",   label: "Dk Pink",   colors: ["Dk Pink"],   count: 3, target: 3 },
  { id: "lt_blue",   label: "Lt Blue",   colors: ["Lt Blue"],   count: 3, target: 3 },
  { id: "dk_blue",   label: "Dk Blue",   colors: ["Dk Blue"],   count: 1, target: 3 },
  { id: "lt_green",  label: "Lt Green",  colors: ["Lt Green"],  count: 2, target: 2 },
  { id: "dk_green",  label: "Dk Green",  colors: ["Dk Green"],  count: 3, target: 2 },
  { id: "lt_purple", label: "Lt Purple", colors: ["Lt Purple"], count: 3, target: 3 },
  { id: "dk_purple", label: "Dk Purple", colors: ["Dk Purple"], count: 1, target: 2 },
  { id: "black",     label: "Black",     colors: ["Black"],     count: 1, target: 2 },
  { id: "brown",     label: "Brown",     colors: ["Brown"],     count: 1, target: 2 },
  { id: "white",     label: "White",     colors: ["White"],     count: 1, target: 2 },
];

const DEFAULT_ICE_CREAM_COLORS: ColorOption[] = [
  { id: "strawberry", label: "Strawberry", colors: ["Strawberry"],                       count: 1, target: 2 },
  { id: "chocolate",  label: "Chocolate",  colors: ["Chocolate"],                        count: 1, target: 4 },
  { id: "vanilla",    label: "Vanilla",    colors: ["Vanilla"],                          count: 1, target: 3 },
  { id: "neapolitan", label: "Neapolitan", colors: ["Strawberry","Vanilla","Chocolate"], count: 1, target: 2 },
];

const DEFAULT_PLATYPUS_COLORS: ColorOption[] = [
  { id: "dkpurple_orange", label: "Dk Purple / Orange", colors: ["Dk Purple","Orange"], count: 1, target: 4 },
  { id: "dkpurple_yellow", label: "Dk Purple / Yellow", colors: ["Dk Purple","Yellow"], count: 2, target: 7 },
  { id: "ltblue_orange",   label: "Lt Blue / Orange",   colors: ["Lt Blue","Orange"],   count: 1, target: 4 },
];

const DEFAULT_FISH_COLORS: ColorOption[] = [
  { id: "ltblue_dkgreen_dkpurple", label: "Lt Blue / Dk Green / Dk Purple", colors: ["Lt Blue","Dk Green","Dk Purple"],  count: 1, target: 5 },
  { id: "red_ltpink_orange",       label: "Red / Lt Pink / Orange",         colors: ["Red","Lt Pink","Orange"],    count: 1, target: 5 },
  { id: "red_ltpink_dkpink",       label: "Red / Lt Pink / Dk Pink",        colors: ["Red","Lt Pink","Dk Pink"],  count: 1, target: 5 },
  { id: "dkgreen_dkpink_ltpurple", label: "Dk Green / Dk Pink / Lt Purple", colors: ["Dk Green","Dk Pink", "Lt Purple"], count: 1, target: 5 },
];

const DEFAULT_ALLIGATOR_COLORS: ColorOption[] = [
  { id: "dkgreen_ltgreen",  label: "Dk Green / Lt Green",  colors: ["Dk Green","Lt Green"], count: 1, target: 6 },
  { id: "dkgreen_yellow",   label: "Dk Green / Yellow",    colors: ["Dk Green","Yellow"],   count: 2, target: 6 },
  { id: "dkgreen_orange",   label: "Dk Green / Orange",    colors: ["Dk Green","Orange"],   count: 2, target: 3 },
  { id: "dkgreen_ltpink",   label: "Dk Green / Lt Pink",   colors: ["Dk Green","Lt Pink"],  count: 1, target: 1 },
  { id: "ltgreen_orange",   label: "Lt Green / Orange",    colors: ["Lt Green","Orange"],   count: 1, target: 1 },
  { id: "ltgreen_yellow",   label: "Lt Green / Yellow",    colors: ["Lt Green","Yellow"],   count: 3, target: 5 },
];

const DEFAULT_DRAGONFLY_COLORS: ColorOption[] = [
  { id: "turquoise_ltpurple", label: "Turquoise / Lt Purple", colors: ["Turquoise","Lt Purple"], count: 0, target: 8 },
  { id: "ltpurple_dkpink",    label: "Lt Purple / Dk Pink",   colors: ["Lt Purple","Dk Pink"],   count: 0, target: 8 },
];

const DEFAULT_FLOWER_COLORS: ColorOption[] = [
  { id: "rainbow",             label: "Rainbow",                         colors: ["Red","Orange","Yellow","Lt Green","Lt Blue","Dk Purple"], count: 1, target: 6 },
  { id: "red_orange_yellow",   label: "Red / Orange / Yellow",           colors: ["Red","Orange","Yellow"],                                   count: 1, target: 5 },
  { id: "ltpurple_pink_white", label: "Lt Purple / Lt Pink / White center", colors: ["Lt Purple","Lt Pink","White"],                                count: 0, target: 4 },
  { id: "blind_box_other",     label: "Blind Box / Other",               colors: ["Lt Blue","Lt Pink","Yellow"],                                 count: 3, target: 0 },
];

const DEFAULT_CHRISTMAS_TREE_COLORS: ColorOption[] = [
  { id: "ltgreen",  label: "Lt Green", colors: ["Lt Green"], count: 6, target: 6 },
  { id: "dkgreen",  label: "Dk Green", colors: ["Dk Green"], count: 20, target: 20 },
];

const COLOR_DESIGNS = ["gecko","crayon","ice_cream","platypus","fish","alligator","dragonfly","flower","xmas_tree"];

const DEFAULT_COLOR_DATA: Record<string, ColorOption[]> = {
  gecko:     DEFAULT_GECKO_COLORS,
  crayon:    DEFAULT_CRAYON_COLORS,
  ice_cream: DEFAULT_ICE_CREAM_COLORS,
  platypus:  DEFAULT_PLATYPUS_COLORS,
  fish:      DEFAULT_FISH_COLORS,
  alligator: DEFAULT_ALLIGATOR_COLORS,
  dragonfly: DEFAULT_DRAGONFLY_COLORS,
  flower:    DEFAULT_FLOWER_COLORS,
  xmas_tree:  DEFAULT_CHRISTMAS_TREE_COLORS,
};

const DEFAULT_MADE: Record<string, number> = {
  axolotl: 0, lobster: 0, fish: 4, platypus: 4, alligator: 10,
  santa: 3, gecko: 38, dragonfly: 0, star_lg: 0, ladybug: 1, snowflake: 1,
  xmas_tree: 26, flower: 5, crayon: 12, ice_cream: 4, star_sm: 2,
};

const DEFAULT_NOV_CL: ChecklistItem[] = [
  { id: "n1",  text: "Register and pay table fee ($60)",  done: false },
  { id: "n2",  text: "Confirm table assignment (A2)",      done: true  },
  { id: "n3",  text: "Set up Venmo / Cash App QR code",   done: false },
  { id: "n4",  text: "Make price tags for all designs",   done: false },
  { id: "n5",  text: "Buy display stands / holders",      done: false },
  { id: "n6",  text: "Bring change (small bills)",        done: false },
  { id: "n7",  text: "Set up LED accent lighting",        done: false },
  { id: "n8",  text: "Print customization order forms",   done: false },
  { id: "n9",  text: "Pack wagon for easy transport",     done: false },
  { id: "n10", text: "Hit 150 keychain production goal",  done: false },
];

const DEFAULT_DEC_CL: ChecklistItem[] = [
  { id: "d1",  text: "Confirm registration and pay fee",  done: false },
  { id: "d2",  text: "Hit 300 keychain production goal",  done: false },
  { id: "d3",  text: "Restock supplies if needed",        done: false },
  { id: "d4",  text: "Set up Venmo / Cash App QR code",   done: false },
  { id: "d5",  text: "Make price tags for all designs",   done: false },
  { id: "d6",  text: "Bring change (small bills)",        done: false },
  { id: "d7",  text: "Print customization order forms",   done: false },
  { id: "d8",  text: "Mini colored pencil bundles ready", done: false },
  { id: "d9",  text: "Handmade paper sheets ready",       done: false },
  { id: "d10", text: "Pack wagon for easy transport",     done: false },
];

// Supplies come from data/bws_supplies.json; spend and stock totals are summed from its items.
type SupplyItem = { item: string; qty: number; unit: string; cost: number };
const SUPPLY_GROUPS = Object.entries(supplies.materials) as [string, SupplyItem[]][];
const sumOf = (items: SupplyItem[], f: (i: SupplyItem) => number) => items.reduce((s, i) => s + f(i), 0);
const TOTAL_BEADS   = sumOf(supplies.materials.beads, i => i.qty);
const TOTAL_CORD_IN = sumOf(supplies.materials.cord, i => i.qty) * 36;
const TOTAL_HW      = sumOf(supplies.materials.hardware.filter(i => i.unit === "combos"), i => i.qty);
const SUPPLY_SPEND  = sumOf(SUPPLY_GROUPS.flatMap(([, items]) => items), i => i.cost);
const COLOR_ACCENTS: Record<string, string> = { gecko:"#4D7CFE", crayon:"#e53e3e", ice_cream:"#f687b3", platypus:"#7b5ee0", fish:"#3b9fe0", alligator:"#38a169", dragonfly:"#9364f7", flower:"#d4a017", xmas_tree:"#38a169" };

// Dark theme tokens (see Dashboard.css for surfaces and motion).
const T = {
  sub:    "rgba(255,255,255,0.7)",
  muted:  "rgba(255,255,255,0.45)",
  line:   "rgba(255,255,255,0.06)",
  track:  "rgba(255,255,255,0.08)",
  blue:   "#4D7CFE",
  brand:  "linear-gradient(90deg,#4D7CFE,#3361D8)",
  violet: "#9364f7",
  green:  "#34d399",
  amber:  "#fbbf24",
  red:    "#f87171",
  orange: "#fb923c",
};

// Staggered slideUp delay for the i-th block on a tab.
const rise = (i: number) => ({ "--d": `${0.3 + Math.min(i, 8) * 0.1}s` } as CSSProperties);

type BarProps = { value: number; max: number; color?: string; h?: number };

function Bar({ value, max, color = T.brand, h = 8 }: BarProps) {
  const pct = Math.min(100, max > 0 ? (value / max) * 100 : 0);
  return (
    <div style={{ background: T.track, borderRadius: 99, height: h, overflow: "hidden" }}>
      <div style={{ background: color, height: "100%", width: `${pct}%`, borderRadius: 99, transition: "width 0.35s ease" }} />
    </div>
  );
}

// Glowing outline traced around its (positioned) parent. The gradient's
// axis rotates every frame so the light sweeps around the shape.
function TracedFrame({ radius = 20 }: { radius?: number }) {
  const svgRef  = useRef<SVGSVGElement>(null);
  const gradRef = useRef<SVGLinearGradientElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(svg);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    let angle = 0;
    let raf = 0;
    const animateGradients = () => {
      const g = gradRef.current;
      if (g) {
        angle = (angle + 1) % 360;
        const a = angle * Math.PI / 180;
        g.setAttribute("x1", `${50 + 45 * Math.cos(a)}%`);
        g.setAttribute("y1", `${50 + 45 * Math.sin(a)}%`);
        g.setAttribute("x2", `${50 + 45 * Math.cos(a + Math.PI)}%`);
        g.setAttribute("y2", `${50 + 45 * Math.sin(a + Math.PI)}%`);
      }
      raf = requestAnimationFrame(animateGradients);
    };
    animateGradients();
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <svg ref={svgRef} className="cfd-trace" aria-hidden="true">
      <defs>
        <linearGradient ref={gradRef} id="glowingGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%"   stopColor="rgba(77, 124, 254, 0)" />
          <stop offset="30%"  stopColor="rgba(77, 124, 254, 0.2)" />
          <stop offset="45%"  stopColor="rgba(77, 124, 254, 0.8)" />
          <stop offset="50%"  stopColor="rgba(77, 124, 254, 1)" />
          <stop offset="55%"  stopColor="rgba(77, 124, 254, 0.8)" />
          <stop offset="70%"  stopColor="rgba(77, 124, 254, 0.2)" />
          <stop offset="100%" stopColor="rgba(77, 124, 254, 0)" />
        </linearGradient>
      </defs>
      {size.w > 0 && (
        <rect
          className="cfd-trace-path"
          x={1.25} y={1.25} width={size.w - 2.5} height={size.h - 2.5} rx={radius - 1}
          pathLength={1000}
          fill="none" stroke="url(#glowingGradient)" strokeWidth={2.5} strokeLinecap="round"
          style={{ filter: "drop-shadow(0 0 3px rgba(77, 124, 254, 0.6))" }}
        />
      )}
    </svg>
  );
}

function BlobTile() {
  return (
    <div className="cfd-blob-tile">
      <div className="blob blob-1" />
      <div className="blob blob-2" />
      <div className="blob blob-3" />
      {/* keychain: ring + bead charm */}
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" style={{ position: "relative", zIndex: 1 }}>
        <circle cx="12" cy="6.5" r="3.5" stroke="white" strokeWidth="2" />
        <path d="M12 10v2.5" stroke="white" strokeWidth="2" strokeLinecap="round" />
        <circle cx="12" cy="17" r="4.5" fill="white" />
      </svg>
    </div>
  );
}

function ColorDots({ colors }: { colors: string[] }) {
  return (
    <div style={{ display: "flex", gap: 3, flexShrink: 0 }}>
      {colors.map((c, i) => (
        <div key={i} style={{
          width: 14, height: 14, borderRadius: "50%",
          background: COLOR_HEX[c] || "#ccc",
          border: "1.5px solid rgba(255,255,255,0.25)", flexShrink: 0,
        }} />
      ))}
    </div>
  );
}

type ChipProps = { label: string; value: string | number; sub?: string; accent?: string };

function Chip({ label, value, sub, accent = T.blue }: ChipProps) {
  return (
    <div className="cfd-card" style={{ padding: "14px 16px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
        <span style={{ width: 6, height: 6, borderRadius: 99, background: accent, boxShadow: `0 0 8px ${accent}` }} />
        <span style={{ fontSize: 10, color: T.muted, textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 500 }}>{label}</span>
      </div>
      <div style={{ fontSize: 24, fontWeight: 700, lineHeight: 1, letterSpacing: "-0.5px" }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: T.muted, marginTop: 4 }}>{sub}</div>}
    </div>
  );
}

function StatRow({ label, value }: { label: string; value: string | number }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 0", borderBottom: `1px solid ${T.line}` }}>
      <span style={{ fontSize: 12, color: T.sub }}>{label}</span>
      <span style={{ fontSize: 13, fontWeight: 600 }}>{value}</span>
    </div>
  );
}

function CardTitle({ children, sub }: { children: ReactNode; sub?: string }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ fontSize: 15, fontWeight: 600 }}>{children}</div>
      {sub && <div style={{ fontSize: 12, color: T.sub, opacity: 0.9, marginTop: 3 }}>{sub}</div>}
    </div>
  );
}

const stepBtn = (size: number): CSSProperties => ({ width: size, height: size, borderRadius: size > 26 ? 10 : 8, fontSize: size > 26 ? 18 : 14, fontWeight: 600, padding: 0 });

type ColorBreakdownProps = {
  colors: ColorOption[];
  onBump: (colorId: string, delta: number) => void;
  accentColor?: string;
  schoolHighlight?: boolean;
};

function ColorBreakdown({ colors, onBump, accentColor = T.blue, schoolHighlight }: ColorBreakdownProps) {
  return (
    <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 4 }}>
      {colors.map(c => {
        const atTarget   = (c.target ?? 0) > 0 && c.count >= (c.target as number);
        const close      = (c.target ?? 0) > 0 && c.count >= (c.target as number) * 0.6;
        const countColor = atTarget ? T.green : close ? T.amber : T.sub;
        const rowBg      = c.school ? "rgba(77,124,254,0.12)" : c.hs ? "rgba(248,113,113,0.1)" : "rgba(255,255,255,0.03)";
        const labelColor = c.school ? "#9db8ff" : c.hs ? "#fca5a5" : "rgba(255,255,255,0.85)";
        return (
          <div key={c.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 8px", borderRadius: 10, background: rowBg }}>
            <ColorDots colors={c.colors} />
            <span style={{ flex: 1, fontSize: 12, fontWeight: (c.school || c.hs) ? 600 : 500, color: labelColor }}>
              {c.label}
              {(c.school || c.hs) && (
                <span style={{ marginLeft: 6, padding: "1px 6px", borderRadius: 99, fontSize: 9, fontWeight: 600, letterSpacing: "0.04em", textTransform: "uppercase", background: "rgba(255,255,255,0.08)" }}>
                  {c.school ? "Elementary" : "HS"}
                </span>
              )}
            </span>
            {!!c.target && c.target > 0 && (
              <span style={{ fontSize: 10, color: countColor, fontWeight: 600, minWidth: 32, textAlign: "right" }}>
                {c.count}/{c.target}
              </span>
            )}
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <button className="cfd-btn cfd-btn-ghost" onClick={() => onBump(c.id, -1)} style={stepBtn(24)}>−</button>
              <span style={{ width: 24, textAlign: "center", fontSize: 13, fontWeight: 700, color: countColor }}>{c.count}</span>
              <button className="cfd-btn" onClick={() => onBump(c.id, 1)} style={{ ...stepBtn(24), background: accentColor }}>+</button>
            </div>
          </div>
        );
      })}
      {schoolHighlight && (
        <div style={{ marginTop: 4, display: "flex", flexDirection: "column", gap: 4 }}>
          <div style={{ padding: "8px 10px", borderRadius: 10, background: "rgba(77,124,254,0.15)", fontSize: 11, color: "#9db8ff", fontWeight: 600 }}>
            Elementary colors (Dk Blue/Yellow): {colors.find(c => c.id === "dkblue_yellow")?.count || 0} / {colors.find(c => c.id === "dkblue_yellow")?.target || 0}
          </div>
          <div style={{ padding: "8px 10px", borderRadius: 10, background: "rgba(248,113,113,0.12)", fontSize: 11, color: "#fca5a5", fontWeight: 600 }}>
            HS fair colors (Red/White): {colors.find(c => c.id === "red_white")?.count || 0} / {colors.find(c => c.id === "red_white")?.target || 0}
          </div>
        </div>
      )}
    </div>
  );
}

const MIX_AND_MATCH: [string, string, string][] = [
  ["2 × $3 items", "$5", "save $1"],
  ["2 × $4–5 items", "$8", "save $1–2"],
  ["1 × $5 + 1 × $3", "$7", "save $1"],
];

type Bundle = {
  name: string; desc: string; items: string[];
  individual: string; bundle: string; save: string; color: string;
};

const NAMED_BUNDLES: Bundle[] = [
  {
    name: "Winter Wonderland Pack",
    desc: "Best holiday bundle",
    items: ["Santa", "Christmas Tree", "Snowflake"],
    individual: "$9", bundle: "$7", save: "$2",
    color: "#7dd3fc",
  },
  {
    name: "School Spirit Pack",
    desc: "School colors favorite",
    items: ["Gecko", "Studley Star (sm)", "Crayon"],
    individual: "$11", bundle: "$9", save: "$2",
    color: "#7c9dff",
  },
  {
    name: "Holiday Pack",
    desc: "Holiday favorite",
    items: ["Santa", "Christmas Tree"],
    individual: "$7", bundle: "$6", save: "$1",
    color: "#34d399",
  },
  {
    name: "Animal Pack",
    desc: "Any 3 animal keychains",
    items: ["Your choice of 3 animals"],
    individual: "$12–15", bundle: "$12", save: "up to $3",
    color: "#fb923c",
  },
  {
    name: "Teacher Gift Set",
    desc: "Thoughtful back-to-school gift",
    items: ["Crayon", "Studley Star (sm)", "Ice Cream Cone"],
    individual: "$9", bundle: "$7", save: "$2",
    color: "#a78bfa",
  },
  {
    name: "Stocking Stuffer Set",
    desc: "Any 5 small keychains — great gift bag filler",
    items: ["Any 5 items $3–5 each"],
    individual: "$15–25", bundle: "$14", save: "$1–11",
    color: "#f87171",
  },
];

export default function Dashboard() {
  const [tab, setTab]           = useState("overview");
  const [made, setMade]         = useState<Record<string, number>>({ ...DEFAULT_MADE });
  const [colorData, setColorData] = useState<Record<string, ColorOption[]>>(() => {
    const d: Record<string, ColorOption[]> = {};
    COLOR_DESIGNS.forEach(id => { d[id] = DEFAULT_COLOR_DATA[id].map(c => ({ ...c })); });
    return d;
  });
  const [openColors, setOpenColors] = useState<Record<string, boolean>>({});
  const [showSupplies, setShowSupplies] = useState(false);
  const [novCl, setNovCl]       = useState<ChecklistItem[]>([...DEFAULT_NOV_CL]);
  const [decCl, setDecCl]       = useState<ChecklistItem[]>([...DEFAULT_DEC_CL]);
  const [loaded, setLoaded]     = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/inventory");
        if (res.ok && res.status !== 204) {
          const d = await res.json();
          if (d.made) setMade({ ...DEFAULT_MADE, ...d.made });
          if (d.colorData) {
            // Smart merge: keep stored counts, take everything else (label, colors,
            // target, school/hs) from current defaults, add missing colorways, and drop stored ids
            // that no longer exist in defaults (stale/renamed — the UI never
            // lets a user create a colorway that isn't already in defaults).
            const merged: Record<string, ColorOption[]> = {};
            COLOR_DESIGNS.forEach(id => {
              if (d.colorData[id]) {
                // Order follows defaults, so new colorways land where they're
                // declared instead of at the end.
                merged[id] = DEFAULT_COLOR_DATA[id].map(def => {
                  const stored = d.colorData[id].find((c: ColorOption) => c.id === def.id);
                  return stored
                    ? { ...def, count: stored.count }
                    : { ...def };
                });
              } else {
                merged[id] = DEFAULT_COLOR_DATA[id].map(c => ({ ...c }));
              }
            });
            setColorData(merged);
          }
          if (d.novCl) setNovCl(d.novCl);
          if (d.decCl) setDecCl(d.decCl);
        }
      } catch {
        // ignore load failures — dashboard falls back to defaults
      }
      setLoaded(true);
    })();
  }, []);

  async function persist(m: Record<string, number>, cd: Record<string, ColorOption[]>, n: ChecklistItem[], d: ChecklistItem[]) {
    try {
      await fetch("/api/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ made: m, colorData: cd, novCl: n, decCl: d }),
      });
    } catch {
      // ignore save failures
    }
  }

  function bump(id: string, delta: number) {
    const n = { ...made, [id]: Math.max(0, (made[id] || 0) + delta) };
    setMade(n); persist(n, colorData, novCl, decCl);
  }
  function setVal(id: string, v: string) {
    const n = { ...made, [id]: Math.max(0, parseInt(v) || 0) };
    setMade(n); persist(n, colorData, novCl, decCl);
  }
  function bumpColor(designId: string, colorId: string, delta: number) {
    const newColors = (colorData[designId] || []).map(c => c.id === colorId ? { ...c, count: Math.max(0, c.count + delta) } : c);
    const newTotal  = newColors.reduce((s, c) => s + c.count, 0);
    const newMade   = { ...made, [designId]: newTotal };
    const newCd     = { ...colorData, [designId]: newColors };
    setColorData(newCd);
    setMade(newMade);
    persist(newMade, newCd, novCl, decCl);
  }
  function toggleColors(id: string) {
    setOpenColors(prev => ({ ...prev, [id]: !prev[id] }));
  }
  function toggleNov(id: string) {
    const n = novCl.map(i => i.id === id ? { ...i, done: !i.done } : i);
    setNovCl(n); persist(made, colorData, n, decCl);
  }

  const totalMade = Object.values(made).reduce((a, b) => a + b, 0);
  const beadsUsed = DESIGNS.reduce((s, d) => s + (made[d.id] || 0) * d.beads, 0);
  const cordUsed  = totalMade * 72;
  const beadsLeft = TOTAL_BEADS - beadsUsed;
  const cordLeft  = TOTAL_CORD_IN - cordUsed;
  const hwLeft    = TOTAL_HW - totalMade;
  const revenue   = DESIGNS.reduce((s, d) => s + (made[d.id] || 0) * d.fairPrice, 0);
  const matCost   = DESIGNS.reduce((s, d) => s + (made[d.id] || 0) * d.cost, 0);
  const profit    = revenue - matCost;
  const today     = new Date();
  const daysNov   = Math.max(0, Math.ceil((new Date("2026-11-21").getTime() - today.getTime()) / 86400000));

  const TABS = [
    { id: "overview",  label: "Overview"  },
    { id: "inventory", label: "Inventory" },
    { id: "bundles",   label: "Bundles"   },
    { id: "fairs",     label: "Fairs"     },
    { id: "checklist", label: "Checklist" },
  ];

  const FAIRS = [
    {
      title: "November High School Fair", sub: "Large community fair · Well attended",
      strip: "linear-gradient(90deg,#ea580c,#fb923c)", color: T.orange,
      facts: [["Date","Nov 21, 2026"],["Hours","10am – 2pm"],["Table","A2 · electricity"],["Fee","$60.00"]],
      breakEven: [["Table fee","$60.00"],["Keychains to break even","~21 sold"],["Projected revenue (150 sold)","~$450"],["Projected profit (after fee)","~$345"]],
      goalLabel: "Production goal: 150", value: Math.min(totalMade, 150), goal: 150,
    },
  ];

  if (!loaded) return (
    <div className="cfd" style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", color: T.muted, fontSize: 14 }}>
      Loading your dashboard…
    </div>
  );

  return (
    <div className="cfd">
      <div className="cfd-shell" style={{ display: "flex", flexDirection: "column", gap: 14 }}>

        {/* ─── HEADER ─── */}
        <div className="cfd-card cfd-hero cfd-enter" style={{ padding: "20px 20px 18px" }}>
          <TracedFrame />
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 60, background: "linear-gradient(to top,#1a1b22,transparent)" }} />
          <div style={{ position: "relative", zIndex: 1 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
                <BlobTile />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 10, letterSpacing: "0.18em", textTransform: "uppercase", color: T.blue, fontWeight: 600, marginBottom: 4 }}>Busy Weeks Studio</div>
                  <div style={{ fontSize: 20, fontWeight: 600, letterSpacing: "-0.4px", lineHeight: 1.1 }}>Craft Fair Dashboard</div>
                </div>
              </div>
              <div style={{ textAlign: "right", flexShrink: 0 }}>
                <div style={{ fontSize: 36, fontWeight: 700, lineHeight: 1, letterSpacing: "-1px", textShadow: "0 0 18px rgba(77,124,254,0.55)" }}>{totalMade}</div>
                <div style={{ fontSize: 11, color: T.muted, marginTop: 3 }}>of 300 keychains</div>
              </div>
            </div>
            <Bar value={totalMade} max={300} h={8} />
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 7, fontSize: 11, color: T.sub }}>
              <span>{Math.round((totalMade / 300) * 100)}% to goal</span>
              <span>{300 - totalMade} remaining</span>
            </div>
          </div>
        </div>

        {/* ─── TABS ─── */}
        <div className="cfd-panel cfd-tabs cfd-rise" style={rise(0)}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`cfd-btn cfd-tab${tab === t.id ? " cfd-btn-primary" : ""}`}
              style={tab === t.id ? { color: "#fff" } : undefined}>
              {t.label}
            </button>
          ))}
        </div>

        {/* ─── CONTENT ─── (keyed so each tab replays its entrance) */}
        <div key={tab}>

        {/* ══ OVERVIEW ══ */}
        {tab === "overview" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div className="cfd-rise" style={{ ...rise(1), display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <Chip label="Revenue (if sold)" value={`$${revenue.toFixed(0)}`} sub="at craft fair prices" accent={T.green} />
              <Chip label="Profit potential"  value={`$${profit.toFixed(0)}`}  sub="after material costs"  accent={T.blue} />
              <div style={{ gridColumn: "1 / -1" }}>
                <Chip label="Days to Nov fair" value={daysNov} sub="Nov 21 · High School" accent={T.orange} />
              </div>
            </div>
            <div className="cfd-card cfd-rise" style={{ ...rise(2), padding: 18 }}>
              <CardTitle>Production Goals</CardTitle>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 6 }}>
                  <span style={{ fontWeight: 500 }}>November goal</span>
                  <span style={{ color: T.sub }}>{Math.min(totalMade, 150)} / 150</span>
                </div>
                <Bar value={Math.min(totalMade, 150)} max={150} color={T.orange} h={8} />
              </div>
            </div>
            <div className="cfd-card cfd-rise" style={{ ...rise(3), padding: 18 }}>
              <CardTitle>Supplies Remaining</CardTitle>
              {[
                { label: "Beads",    left: beadsLeft,           total: TOTAL_BEADS,   sub: `~${Math.floor(beadsLeft/63)} keychains`,    color: T.amber },
                { label: "Cord",     left: cordLeft,            total: TOTAL_CORD_IN, sub: `~${Math.round(cordLeft/36)} yds`,           color: T.green },
                { label: "Hardware", left: Math.max(0,hwLeft),  total: TOTAL_HW,      sub: `${Math.max(0,hwLeft)} closures`,            color: T.blue },
              ].map(s => (
                <div key={s.label} style={{ marginBottom: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 5 }}>
                    <span style={{ fontWeight: 500 }}>{s.label}</span>
                    <span style={{ color: T.muted }}>{s.sub}</span>
                  </div>
                  <Bar value={Math.max(0,s.left)} max={s.total} color={s.color} h={7} />
                </div>
              ))}
            </div>
            <div className="cfd-card cfd-rise" style={{ ...rise(4), padding: 18 }}>
              <CardTitle>Financials</CardTitle>
              <div style={{ borderBottom: `1px solid ${T.line}` }}>
                <button className="cfd-btn" onClick={() => setShowSupplies(v => !v)} style={{
                  width: "100%", padding: "9px 0", background: "transparent",
                  justifyContent: "space-between", textAlign: "left",
                }}>
                  <span style={{ fontSize: 12, color: T.sub }}>
                    Total supply spend <span style={{ fontSize: 10, color: T.muted, marginLeft: 4 }}>{showSupplies ? "▲ hide" : "▼ show"}</span>
                  </span>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>-${SUPPLY_SPEND.toFixed(2)}</span>
                </button>
                {showSupplies && (
                  <div className="cfd-panel" style={{ padding: "4px 12px 8px", marginBottom: 10 }}>
                    {SUPPLY_GROUPS.map(([group, items]) => (
                      <div key={group}>
                        <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0 4px", fontSize: 10, color: T.muted, textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 600 }}>
                          <span>{group}</span>
                          <span>${sumOf(items, i => i.cost).toFixed(2)}</span>
                        </div>
                        {items.map(i => (
                          <div key={i.item} style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "5px 0", fontSize: 12 }}>
                            <span style={{ color: "rgba(255,255,255,0.85)" }}>
                              {i.item}
                              <span style={{ color: T.muted, marginLeft: 6 }}>{i.qty.toLocaleString()} {i.unit}</span>
                            </span>
                            <span style={{ fontWeight: 600, whiteSpace: "nowrap", color: i.cost === 0 ? T.green : undefined }}>
                              {i.cost === 0 ? "free" : `$${i.cost.toFixed(2)}`}
                            </span>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <StatRow label="Material cost (made so far)" value={`-$${matCost.toFixed(2)}`} />
              <StatRow label="Table fee (Nov fair)"        value="-$60.00" />
              <StatRow label="Revenue if all sold"         value={`$${revenue.toFixed(2)}`} />
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 12, marginTop: 2 }}>
                <span style={{ fontSize: 13, fontWeight: 600 }}>Net profit potential</span>
                <span style={{ fontSize: 20, fontWeight: 700, color: T.green }}>${(profit - 60).toFixed(2)}</span>
              </div>
            </div>
          </div>
        )}

        {/* ══ INVENTORY ══ */}
        {tab === "inventory" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div className="cfd-rise" style={{ ...rise(1), fontSize: 12, color: T.muted, padding: "0 2px 2px" }}>Tap +/− or type to update. Designs with a color breakdown can be expanded.</div>
            {DESIGNS.map((d, i) => {
              const m         = made[d.id] || 0;
              const hasColors = COLOR_DESIGNS.includes(d.id);
              const isOpen    = openColors[d.id];
              const safeColors = hasColors ? (colorData[d.id] || []) : [];
              const colorTotal = safeColors.reduce((s, c) => s + c.count, 0);
              // Designs with a color breakdown derive their target from it so the two can't drift.
              const colorTarget = safeColors.reduce((s, c) => s + (c.target ?? 0), 0);
              const target    = colorTarget > 0 ? colorTarget : d.target;
              const pct       = target > 0 ? Math.min(100, Math.round((m / target) * 100)) : 0;
              const barColor  = pct >= 100 ? T.green : pct >= 60 ? T.amber : T.red;
              const dProfit   = (d.fairPrice - d.cost).toFixed(2);

              return (
                <div key={d.id} className="cfd-card cfd-rise" style={{ ...rise(2 + i), padding: "14px 16px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 15, fontWeight: 600 }}>{d.name}</div>
                      <div style={{ fontSize: 11, color: T.muted, marginTop: 3 }}>
                        {d.beads} beads · cost ${d.cost} · fair ${d.fairPrice} · etsy ${d.etsyPrice} · profit ${dProfit}
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginLeft: 8 }}>
                      <button className="cfd-btn cfd-btn-ghost" onClick={() => bump(d.id,-1)} style={stepBtn(30)}>−</button>
                      <input className="cfd-input" type="number" value={m} min={0} onChange={e=>setVal(d.id,e.target.value)}
                        style={{ width:46,height:30,textAlign:"center",borderRadius:10,fontSize:15,fontWeight:700 }} />
                      <button className="cfd-btn cfd-btn-primary" onClick={() => bump(d.id,1)} style={stepBtn(30)}>+</button>
                    </div>
                  </div>
                  <div style={{ display:"flex",justifyContent:"space-between",fontSize:11,color:T.muted,marginBottom:5 }}>
                    <span>Target: {target}</span>
                    <span style={{ color:barColor,fontWeight:600 }}>{pct}%</span>
                  </div>
                  <Bar value={m} max={target} color={barColor} h={6} />

                  {/* COLOR BREAKDOWN TOGGLE */}
                  {hasColors && (
                    <div style={{ marginTop: 12 }}>
                      <button className="cfd-btn cfd-btn-ghost" onClick={() => toggleColors(d.id)} style={{
                        width:"100%",padding:"8px 12px",borderRadius:10,
                        fontSize:12,fontWeight:500,justifyContent:"space-between",
                      }}>
                        <span>Color breakdown ({colorTotal} total)</span>
                        <span style={{ fontSize:10,color:T.muted }}>{isOpen ? "▲ hide" : "▼ show"}</span>
                      </button>
                      {isOpen && (
                        <ColorBreakdown
                          colors={safeColors}
                          onBump={(colorId, delta) => bumpColor(d.id, colorId, delta)}
                          accentColor={COLOR_ACCENTS[d.id] || T.blue}
                          schoolHighlight={d.id === "gecko"}
                        />
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Totals */}
            <div className="cfd-card cfd-hero cfd-rise" style={{ ...rise(10), padding:"18px 20px" }}>
              <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center" }}>
                <div>
                  <div style={{ fontSize:15,fontWeight:600 }}>Total Made</div>
                  <div style={{ fontSize:12,color:T.sub,marginTop:3 }}>{300-totalMade} more to reach goal</div>
                </div>
                <div style={{ textAlign:"right" }}>
                  <div style={{ fontSize:36,fontWeight:700,lineHeight:1,letterSpacing:"-1px",textShadow:"0 0 18px rgba(77,124,254,0.55)" }}>{totalMade}</div>
                  <div style={{ fontSize:11,color:T.muted }}>of 300</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ══ BUNDLES ══ */}
        {tab === "bundles" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div className="cfd-rise" style={{ ...rise(1), fontSize: 12, color: T.muted, padding: "0 2px 2px" }}>Bundle pricing for craft fairs. Show savings clearly on your table signage.</div>

            {/* Mix & Match */}
            <div className="cfd-card cfd-rise" style={{ ...rise(2), padding: 18 }}>
              <CardTitle sub="Any 2 keychains — save $1">Mix & Match 2-Pack</CardTitle>
              {MIX_AND_MATCH.map(([combo, price, save]) => (
                <div key={combo} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 0", borderBottom: `1px solid ${T.line}` }}>
                  <span style={{ fontSize: 13, color: T.sub }}>{combo}</span>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <span style={{ fontSize: 11, color: T.muted }}>{save}</span>
                    <span style={{ fontSize: 15, fontWeight: 700, color: T.green }}>{price}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Named bundles */}
            {NAMED_BUNDLES.map((b, i) => (
              <div key={b.name} className="cfd-card cfd-rise" style={{ ...rise(3 + i), padding: "16px 18px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 600 }}>{b.name}</div>
                    <div style={{ fontSize: 12, color: T.sub, marginTop: 3 }}>{b.desc}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 22, fontWeight: 700, color: b.color }}>{b.bundle}</div>
                    <div style={{ fontSize: 10, color: T.muted }}>save {b.save}</div>
                  </div>
                </div>
                <div style={{ background: `${b.color}14`, border: `1px solid ${b.color}26`, borderRadius: 12, padding: "10px 12px", marginTop: 10 }}>
                  <div style={{ fontSize: 11, color: T.muted, marginBottom: 4 }}>Includes:</div>
                  {b.items.map(item => (
                    <div key={item} style={{ fontSize: 12, fontWeight: 600, color: b.color }}>• {item}</div>
                  ))}
                  <div style={{ fontSize: 11, color: T.muted, marginTop: 4 }}>Regular price: {b.individual}</div>
                </div>
              </div>
            ))}

            {/* Etsy bundle note */}
            <div className="cfd-card cfd-hero cfd-rise" style={{ ...rise(9), padding: 18 }}>
              <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 8, color: "#9db8ff" }}>Etsy Bundle Strategy</div>
              <div style={{ fontSize: 13, color: T.sub, lineHeight: 1.6 }}>
                Create separate Etsy listings for each bundle. Bundles typically convert better and reduce per-listing fees. Start with the Animal Pack and Holiday Pack — both photograph well as a group and have strong gift appeal.
              </div>
            </div>
          </div>
        )}

        {/* ══ FAIRS ══ */}
        {tab === "fairs" && (
          <div style={{ display:"flex",flexDirection:"column",gap:14 }}>
            {FAIRS.map((f, i) => (
              <div key={f.title} className="cfd-card cfd-rise" style={{ ...rise(1 + i), overflow:"hidden" }}>
                <div style={{ background:f.strip,padding:"14px 18px" }}>
                  <div style={{ fontSize:16,fontWeight:600 }}>{f.title}</div>
                  <div style={{ fontSize:12,color:"rgba(255,255,255,0.8)",marginTop:3 }}>{f.sub}</div>
                </div>
                <div style={{ padding:18 }}>
                  <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:14 }}>
                    {f.facts.map(([k,v])=>(
                      <div key={k} className="cfd-panel" style={{ padding:"10px 12px" }}>
                        <div style={{ fontSize:10,color:T.muted,textTransform:"uppercase",letterSpacing:"0.06em" }}>{k}</div>
                        <div style={{ fontSize:13,fontWeight:600,marginTop:3 }}>{v}</div>
                      </div>
                    ))}
                  </div>
                  <div className="cfd-panel" style={{ padding:"12px 14px",marginBottom:16 }}>
                    <div style={{ fontSize:12,fontWeight:600,marginBottom:6 }}>Break-even Analysis</div>
                    {f.breakEven.map(([k,v]) => <StatRow key={k} label={k} value={v} />)}
                  </div>
                  <div style={{ fontSize:12,fontWeight:500,marginBottom:6 }}>{f.goalLabel}</div>
                  <Bar value={f.value} max={f.goal} color={f.color} h={8} />
                  <div style={{ fontSize:11,color:T.muted,marginTop:5 }}>{f.value} / {f.goal} made</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ══ CHECKLIST ══ */}
        {tab === "checklist" && (
          <div style={{ display:"flex",flexDirection:"column",gap:14 }}>
            {[
              { title:"November Fair Prep",list:novCl,toggle:toggleNov,color:T.orange },
            ].map(({ title,list,toggle,color }, i) => {
              const done = list.filter(item=>item.done).length;
              return (
                <div key={title} className="cfd-card cfd-rise" style={{ ...rise(1 + i), overflow:"hidden" }}>
                  <div style={{ padding:"16px 18px 10px" }}>
                    <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10 }}>
                      <div style={{ fontSize:15,fontWeight:600 }}>{title}</div>
                      <div style={{ fontSize:12,fontWeight:600,color }}>{done}/{list.length}</div>
                    </div>
                    <Bar value={done} max={list.length} color={color} h={6} />
                  </div>
                  <div style={{ padding:"4px 10px 12px" }}>
                    {list.map(item => (
                      <div key={item.id} onClick={()=>toggle(item.id)} style={{
                        display:"flex",alignItems:"center",gap:12,padding:"10px 8px",
                        borderRadius:10,cursor:"pointer",
                        background:item.done?`${color}14`:"transparent",
                        marginBottom:2,transition:"background 0.15s",
                      }}>
                        <div style={{
                          width:20,height:20,borderRadius:6,flexShrink:0,
                          background:item.done?color:"transparent",
                          border:item.done?"none":"1.5px solid rgba(255,255,255,0.25)",
                          display:"flex",alignItems:"center",justifyContent:"center",
                          transition:"all 0.15s",
                        }}>
                          {item.done && <span style={{ color:"#1a1b22",fontSize:12,fontWeight:800 }}>✓</span>}
                        </div>
                        <span style={{
                          fontSize:13,fontWeight:item.done?400:500,
                          color:item.done?color:"rgba(255,255,255,0.85)",
                          textDecoration:item.done?"line-through":"none",
                        }}>{item.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
        </div>
      </div>
    </div>
  );
}
