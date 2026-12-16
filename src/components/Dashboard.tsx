import { useState, useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import "./Dashboard.css";
import supplies from "../../data/bws_supplies.json";
import packets from "../../data/bws_coloring_packets.json";

// A design or colorway tagged `only` is packed for that fair alone.
type Fair = "nov" | "dec";

type ColorOption = {
  id: string;
  label: string;
  colors: string[];
  count: number;
  target?: number;
  school?: boolean;
  hs?: boolean;
  only?: Fair;
};

type ChecklistItem = { id: string; text: string; done: boolean };

const DESIGNS = [
  { id: "axolotl",    name: "Axolotl",           beads: 114, cost: 1.21, fairPrice: 6, etsyPrice: 9, target: 3 },
  { id: "lobster",    name: "Lobster",            beads: 96,  cost: 1.04, fairPrice: 6, etsyPrice: 8, target: 11 },
  { id: "fish",       name: "Fish",               beads: 87,  cost: 0.96, fairPrice: 6, etsyPrice: 7, target: 13 },
  { id: "platypus",   name: "Platypus",           beads: 85,  cost: 0.95, fairPrice: 6, etsyPrice: 8, target: 4 },
  { id: "alligator",  name: "Alligator",          beads: 76,  cost: 0.87, fairPrice: 5, etsyPrice: 7, target: 17 },
  { id: "santa",      name: "Santa",              beads: 70,  cost: 0.81, fairPrice: 4, etsyPrice: 7, target: 3 },
  { id: "gecko",      name: "Gecko",              beads: 60,  cost: 0.72, fairPrice: 6, etsyPrice: 5,  target: 51 },
  { id: "dragonfly",  name: "Dragonfly",          beads: 57,  cost: 0.70, fairPrice: 5, etsyPrice: 6,  target: 16 },
  { id: "star_lg",    name: "Studley Star (lg)",  beads: 55,  cost: 0.68, fairPrice: 6, etsyPrice: 5,  target: 5, only: "dec" as Fair },
  { id: "ladybug",    name: "Ladybug",            beads: 52,  cost: 0.65, fairPrice: 4, etsyPrice: 5,  target: 1 },
  { id: "snowflake",  name: "Snowflake",          beads: 48,  cost: 0.62, fairPrice: 5, etsyPrice: 5,  target: 17 },
  { id: "xmas_tree",  name: "Christmas Tree",     beads: 44,  cost: 0.58, fairPrice: 5, etsyPrice: 5,  target: 26 },
  { id: "flower",     name: "Flower Chain",       beads: 42,  cost: 0.56, fairPrice: 4, etsyPrice: 5,  target: 11 },
  { id: "crayon",     name: "Crayon",             beads: 33,  cost: 0.48, fairPrice: 4, etsyPrice: 5,  target: 33 },
  { id: "ice_cream",  name: "Ice Cream Cone",     beads: 32,  cost: 0.48, fairPrice: 4, etsyPrice: 5,  target: 11 },
  { id: "star_sm",    name: "Studley Star (sm)",  beads: 25,  cost: 0.41, fairPrice: 4, etsyPrice: 4,  target: 5, only: "dec" as Fair },
];

// Production closed Nov 22, 2026: every target above (and each colorway target)
// is what had been made by then, counting stock plus sold. Anything made after is bonus.
const PRODUCTION_GOAL = DESIGNS.reduce((s, d) => s + d.target, 0);

const COLOR_HEX: Record<string, string> = {
  "Md Blue": "#2b6cb0",  "Lt Blue": "#63b3ed",   "Yellow": "#ecc94b",
  "Red": "#e53e3e",      "Orange": "#ed8936",     "Lt Green": "#68d391",
  "Dk Green": "#276749", "Black": "#1a202c",      "Lt Pink": "#f687b3",
  "Dk Purple": "#6b46c1","Lt Purple": "#9f7aea",  "White": "#e2e8f0",
  "Brown": "#92400e",    "Dk Pink": "#d53f8c",    "Turquoise": "#38b2ac",
  "Strawberry": "#fca5a5","Chocolate": "#6b3a2a", "Vanilla": "#fef3c7",
  "Gold": "#d4a017",     "Silver": "#94a3b8",   "Dk Blue": "#070ec8"
};

const DEFAULT_GECKO_COLORS: ColorOption[] = [
  // --- School spirit / team colors (high volume) ---
  { id: "dkblue_yellow",  label: "Dk Blue / Yellow",  colors: ["Dk Blue","Yellow"],  count: 18, target: 18,  school: true, only: "dec" },
  { id: "red_white",      label: "Red / White",        colors: ["Red","White"],       count: 1,  target: 1, hs: true },
  { id: "black_gold",     label: "Black / Gold",       colors: ["Black","Gold"],      count: 1,  target: 1 },
  { id: "black_silver",   label: "Black / Silver",     colors: ["Black","Silver"],    count: 0,  target: 0 },
  { id: "red_black",      label: "Red / Black",        colors: ["Red","Black"],       count: 1,  target: 1 },
  // --- Red combos (holiday + all-around popular) ---
  { id: "red_ltpink",     label: "Red / Lt Pink",      colors: ["Red","Lt Pink"],     count: 1,  target: 1 },  // pink = perennial bestseller
  { id: "red_ltgreen",    label: "Red / Lt Green",     colors: ["Red","Lt Green"],    count: 1,  target: 1 },  // Christmas!
  { id: "red_orange",     label: "Red / Orange",       colors: ["Red","Orange"],      count: 1,  target: 1 },
  { id: "red_yellow",     label: "Red / Yellow",       colors: ["Red","Yellow"],      count: 1,  target: 1 },
  { id: "red_dkblue",     label: "Red / Dk Blue",      colors: ["Red","Dk Blue"],     count: 1,  target: 1 },  // patriotic
  { id: "red_dkgreen",    label: "Red / Dk Green",     colors: ["Red","Dk Green"],    count: 1,  target: 1 },  // Christmas
  { id: "orange_red",     label: "Orange / Red",       colors: ["Orange","Red"],      count: 1,  target: 1 },
  { id: "red_dkpurple",   label: "Red / Dk Purple",    colors: ["Red","Dk Purple"],   count: 1,  target: 1 },
  { id: "red_ltblue",     label: "Red / Lt Blue",      colors: ["Red","Lt Blue"],     count: 1,  target: 1 },
  // --- Turquoise combos (Fall 2026 Neptune Green trend) ---
  { id: "dkpink_turquoise",    label: "Dk Pink / Turquoise",    colors: ["Dk Pink","Turquoise"],    count: 1, target: 1 },  // Festival Fuchsia + Neptune Green
  { id: "turquoise_dkpurple",  label: "Turquoise / Dk Purple",  colors: ["Turquoise","Dk Purple"],  count: 1, target: 2 },  // both trending F26
  { id: "dkpurple_turquoise",  label: "Dk Purple / Turquoise",  colors: ["Dk Purple","Turquoise"],  count: 1, target: 2 },
  { id: "turquoise_dkpink",    label: "Turquoise / Dk Pink",    colors: ["Turquoise","Dk Pink"],    count: 1, target: 1 },
  // --- Pink / purple (Foxglove trend + perennial bestseller) ---
  { id: "ltpink_dkpurple",     label: "Lt Pink / Dk Purple",    colors: ["Lt Pink","Dk Purple"],    count: 1, target: 1 },  // Foxglove vibes
  { id: "dkpurple_ltpink",     label: "Dk Purple / Lt Pink",    colors: ["Dk Purple","Lt Pink"],    count: 1, target: 1 },
  { id: "dkpurple_yellow",     label: "Dk Purple / Yellow",     colors: ["Dk Purple","Yellow"],     count: 1, target: 1 },  // bold contrast
  { id: "yellow_dkpurple",     label: "Yellow / Dk Purple",     colors: ["Yellow","Dk Purple"],     count: 1, target: 1 },
  // --- Orange / yellow (Acacia yellow trend, bright attention-getters) ---
  { id: "orange_yellow",       label: "Orange / Yellow",        colors: ["Orange","Yellow"],        count: 1, target: 1 },
  { id: "yellow_orange",       label: "Yellow / Orange",        colors: ["Yellow","Orange"],        count: 1, target: 1 },
  // --- White combos (clean / Christmas / soft) ---
  { id: "white_red",      label: "White / Red",        colors: ["White","Red"],       count: 1,  target: 1 },  // festive
  { id: "white_dkgreen",  label: "White / Dk Green",   colors: ["White","Dk Green"],  count: 1,  target: 1 },  // Christmas
  { id: "white_yellow",   label: "White / Yellow",     colors: ["White","Yellow"],    count: 1,  target: 1 },
  { id: "white_ltblue",   label: "White / Lt Blue",    colors: ["White","Lt Blue"],   count: 1,  target: 1 },
  { id: "white_dkpurple", label: "White / Dk Purple",  colors: ["White","Dk Purple"], count: 1,  target: 1 },
  { id: "white_black",    label: "White / Black",      colors: ["White","Black"],     count: 1,  target: 1 },
  { id: "dkblue_ltblue",  label: "Dk Blue / Lt Blue",  colors: ["Dk Blue","Lt Blue"], count: 1,  target: 1 },
  { id: "white_orange",   label: "White / Orange",     colors: ["White","Orange"],    count: 1,  target: 1 },
  { id: "white_ltgreen",  label: "White / Lt Green",   colors: ["White","Lt Green"],  count: 1,  target: 1 },
];

const DEFAULT_CRAYON_COLORS: ColorOption[] = [
  { id: "red",       label: "Red",       colors: ["Red"],       count: 3, target: 3 },
  { id: "orange",    label: "Orange",    colors: ["Orange"],    count: 3, target: 3 },
  { id: "yellow",    label: "Yellow",    colors: ["Yellow"],    count: 1, target: 1 },
  { id: "lt_pink",   label: "Lt Pink",   colors: ["Lt Pink"],   count: 3, target: 3 },
  { id: "dk_pink",   label: "Dk Pink",   colors: ["Dk Pink"],   count: 3, target: 3 },
  { id: "lt_blue",   label: "Lt Blue",   colors: ["Lt Blue"],   count: 3, target: 3 },
  { id: "dk_blue",   label: "Dk Blue",   colors: ["Dk Blue"],   count: 1, target: 3 },
  { id: "lt_green",  label: "Lt Green",  colors: ["Lt Green"],  count: 2, target: 2 },
  { id: "dk_green",  label: "Dk Green",  colors: ["Dk Green"],  count: 3, target: 2 },
  { id: "lt_purple", label: "Lt Purple", colors: ["Lt Purple"], count: 3, target: 3 },
  { id: "dk_purple", label: "Dk Purple", colors: ["Dk Purple"], count: 1, target: 1 },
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
  { id: "dkpurple_orange", label: "Dk Purple / Orange", colors: ["Dk Purple","Orange"], count: 1, target: 1 },
  { id: "dkpurple_yellow", label: "Dk Purple / Yellow", colors: ["Dk Purple","Yellow"], count: 2, target: 2 },
  { id: "ltblue_orange",   label: "Lt Blue / Orange",   colors: ["Lt Blue","Orange"],   count: 1, target: 1 },
];

const DEFAULT_FISH_COLORS: ColorOption[] = [
  { id: "ltblue_dkgreen_dkpurple", label: "Lt Blue / Dk Green / Dk Purple", colors: ["Lt Blue","Dk Green","Dk Purple"],  count: 1, target: 1 },
  { id: "red_ltpink_orange",       label: "Red / Lt Pink / Orange",         colors: ["Red","Lt Pink","Orange"],    count: 1, target: 5 },
  { id: "red_ltpink_dkpink",       label: "Red / Lt Pink / Dk Pink",        colors: ["Red","Lt Pink","Dk Pink"],  count: 1, target: 1 },
  { id: "dkgreen_dkpink_ltpurple", label: "Dk Green / Dk Pink / Lt Purple", colors: ["Dk Green","Dk Pink", "Lt Purple"], count: 1, target: 1 },
  { id: "mdblue_yellow_turquoise", label: "Med Blue / Yellow / Turquoise", colors: ["Md Blue","Yellow","Turquoise"], count: 0, target: 5 },
];

const DEFAULT_ALLIGATOR_COLORS: ColorOption[] = [
  { id: "dkgreen_ltgreen",  label: "Dk Green / Lt Green",  colors: ["Dk Green","Lt Green"], count: 1, target: 4 },
  { id: "dkgreen_yellow",   label: "Dk Green / Yellow",    colors: ["Dk Green","Yellow"],   count: 2, target: 4 },
  { id: "dkgreen_orange",   label: "Dk Green / Orange",    colors: ["Dk Green","Orange"],   count: 2, target: 2 },
  { id: "dkgreen_ltpink",   label: "Dk Green / Lt Pink",   colors: ["Dk Green","Lt Pink"],  count: 1, target: 1 },
  { id: "ltgreen_orange",   label: "Lt Green / Orange",    colors: ["Lt Green","Orange"],   count: 1, target: 1 },
  { id: "ltgreen_yellow",   label: "Lt Green / Yellow",    colors: ["Lt Green","Yellow"],   count: 3, target: 4 },
];

const DEFAULT_DRAGONFLY_COLORS: ColorOption[] = [
  { id: "turquoise_ltpurple", label: "Turquoise / Lt Purple", colors: ["Turquoise","Lt Purple"], count: 0, target: 8 },
  { id: "ltpurple_dkpink",    label: "Lt Purple / Dk Pink",   colors: ["Lt Purple","Dk Pink"],   count: 0, target: 8 },
];

const DEFAULT_FLOWER_COLORS: ColorOption[] = [
  { id: "rainbow",             label: "Rainbow",                         colors: ["Red","Orange","Yellow","Lt Green","Lt Blue","Dk Purple"], count: 1, target: 6 },
  { id: "red_orange_yellow",   label: "Red / Orange / Yellow",           colors: ["Red","Orange","Yellow"],                                   count: 1, target: 1 },
  { id: "ltpurple_pink_white", label: "Lt Purple / Lt Pink / White center", colors: ["Lt Purple","Lt Pink","White"],                                count: 0, target: 1 },
  { id: "blind_box_other",     label: "Blind Box / Other",               colors: ["Lt Blue","Lt Pink","Yellow"],                                 count: 3, target: 3 },
];

const DEFAULT_CHRISTMAS_TREE_COLORS: ColorOption[] = [
  { id: "ltgreen",  label: "Lt Green", colors: ["Lt Green"], count: 6, target: 6 },
  { id: "dkgreen",  label: "Dk Green", colors: ["Dk Green"], count: 20, target: 20 },
];

// Stickers: tracked separately from keychains (not in DESIGNS, so they don't count toward keychain totals, beads or cord). Priced in EXTRAS.
const DEFAULT_STICKERS: ColorOption[] = [
  { id: "strawberry", label: "Strawberry", colors: [], count: 2 },
  { id: "boba_tea", label: "Boba Tea", colors: [], count: 2 },
  { id: "pizza", label: "Pizza", colors: [], count: 2 },
  { id: "pretzel", label: "Pretzel", colors: [], count: 2 },
  { id: "rainbow_cupcake", label: "Rainbow Cupcake", colors: [], count: 1 },
  { id: "pineapple", label: "Pineapple", colors: [], count: 2 },
  { id: "taco", label: "Taco", colors: [], count: 2 },
  { id: "banana", label: "Banana", colors: [], count: 2 },
  { id: "fries", label: "Fries", colors: [], count: 2 },
  { id: "hamburger", label: "Hamburger", colors: [], count: 2 },
  { id: "watermelon", label: "Watermelon", colors: [], count: 2 },
  { id: "family_fun_football", label: "Family, Fun, Football", colors: [], count: 2 },
  { id: "holiday_latte", label: "Holiday Latte", colors: [], count: 2 },
  { id: "winter_piggie", label: "Winter Piggie", colors: [], count: 2 },
  { id: "snowman", label: "Snowman", colors: [], count: 2 },
  { id: "winter_hedgie", label: "Winter Hedgie", colors: [], count: 2 },
  { id: "winter_raccoon", label: "Winter Raccoon", colors: [], count: 2 },
  { id: "holly_jolly_mess", label: "Holly Jolly Mess", colors: [], count: 2 },
  { id: "always_cold", label: "Always Cold", colors: [], count: 2 },
  { id: "blue_snowflake", label: "Blue Snowflake", colors: [], count: 2 },
  { id: "pink_snowflake", label: "Pink Snowflake", colors: [], count: 2 },
  { id: "rainbow_snowflake", label: "Rainbow Snowflake", colors: [], count: 2 },
  { id: "alien_heart", label: "Alien Heart", colors: [], count: 3 },
  { id: "daisy_circle", label: "Daisy Circle", colors: [], count: 3 },
  { id: "colorful_sun", label: "Colorful Sun", colors: [], count: 3 },
  { id: "cup_of_ambition", label: "Cup of Ambition", colors: [], count: 3 },
  { id: "let_me_overthink_this", label: "Let Me Overthink This", colors: [], count: 3 },
  { id: "do_it_for_the_plot", label: "Do It for the Plot", colors: [], count: 3 },
  { id: "official_cookie_tester", label: "Official Cookie Tester", colors: [], count: 3 },
  { id: "holiday_capybara", label: "Holiday Capybara", colors: [], count: 3 },
  { id: "holiday_otter", label: "Holiday Otter", colors: [], count: 3 },
  { id: "reading_goose", label: "Reading Goose", colors: [], count: 3 },
  { id: "today_a_reader", label: "Today a Reader", colors: [], count: 3 },
  { id: "laptop_cat", label: "Laptop Cat", colors: [], count: 3 },
  { id: "one_more_chapter_open_book", label: "One More Chapter Open Book", colors: [], count: 3 },
  { id: "no_shelf_control", label: "No Shelf Control", colors: [], count: 3 },
  { id: "reading_puppy", label: "Reading Puppy", colors: [], count: 3 },
  { id: "booked_dragon", label: "Booked Dragon", colors: [], count: 3 },
  { id: "one_more_chapter", label: "One More Chapter", colors: [], count: 3 },
  { id: "unwanted_conversation", label: "Unwanted Conversation", colors: [], count: 3 },
  { id: "every_story_matters", label: "Every Story Matters", colors: [], count: 3 },
  { id: "story_seeker", label: "Story Seeker", colors: [], count: 3 },
];

// Bookmarks: tracked like stickers, separate from keychain totals.
const DEFAULT_BOOKMARKS: ColorOption[] = [
  { id: "santa", label: "Santa", colors: [], count: 1 },
  { id: "winter_bear", label: "Winter Bear", colors: [], count: 1 },
  { id: "cozy_pattern", label: "Cozy Pattern", colors: [], count: 1 },
  { id: "holly_jolly_snowman", label: "Holly Jolly Snowman", colors: [], count: 1 },
  { id: "cozy_up_polar_bear", label: "Cozy Up Polar Bear", colors: [], count: 1 },
  { id: "penguin", label: "Penguin", colors: [], count: 1 },
  { id: "reindeer", label: "Reindeer", colors: [], count: 1 },
  { id: "astronaut", label: "Astronaut", colors: [], count: 1 },
  { id: "dragon", label: "Dragon", colors: [], count: 5 },
  { id: "wolf", label: "Wolf", colors: [], count: 5 },
  { id: "santa_tiger", label: "Santa Tiger", colors: [], count: 5 },
  { id: "blue_check_smiles", label: "Blue Check Smiles", colors: [], count: 5 },
  { id: "black_check_smiles", label: "Black Check Smiles", colors: [], count: 5 },
  { id: "truck", label: "Truck", colors: [], count: 5 },
  { id: "better_with_books", label: "Better With Books", colors: [], count: 5 },
  { id: "fox", label: "Fox", colors: [], count: 5 },
];

// Felt ornaments: tracked like stickers, separate from keychain totals.
const DEFAULT_ORNAMENTS: ColorOption[] = [
  { id: "gingerbread_n",        label: "Gingerbread N",        colors: [], count: 8 },
  { id: "gingerbread_a",        label: "Gingerbread A",        colors: [], count: 8 },
  { id: "gingerbread_man",      label: "Gingerbread Man",      colors: [], count: 6 },
  { id: "gingerbread_girl",     label: "Gingerbread Girl",     colors: [], count: 6 },
  { id: "gingerbread_house",    label: "Gingerbread House",    colors: [], count: 5 },
  { id: "gingerbread_mitten",   label: "Gingerbread Mitten",   colors: [], count: 4 },
  { id: "gingerbread_stocking", label: "Gingerbread Stocking", colors: [], count: 4 },
];

// Non-keychain products. Items sharing a deal `pool` count together toward it
// (stickers and bookmarks mix and match for 3 for $5).
type Deal = { pool: string; n: number; price: number };
const EXTRAS: { key: string; title: string; singular: string; price: number; deal: Deal; note: string }[] = [
  { key: "stickers",  title: "Stickers",       singular: "sticker",  price: 2, deal: { pool: "paper", n: 3, price: 5 },      note: "$2 or 3 for $5 (mix with bookmarks)" },
  { key: "bookmarks", title: "Bookmarks",      singular: "bookmark", price: 2, deal: { pool: "paper", n: 3, price: 5 },      note: "$2 or 3 for $5 (mix with stickers)" },
  { key: "ornaments", title: "Felt Ornaments", singular: "ornament", price: 6, deal: { pool: "ornaments", n: 2, price: 10 }, note: "$6 or 2 for $10" },
];

const COLOR_DESIGNS = ["gecko","crayon","ice_cream","platypus","fish","alligator","dragonfly","flower","xmas_tree","stickers","bookmarks","ornaments"];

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
  stickers:  DEFAULT_STICKERS,
  bookmarks: DEFAULT_BOOKMARKS,
  ornaments: DEFAULT_ORNAMENTS,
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
  { id: "d2",  text: "Hit 227 keychain production goal",  done: true  },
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
const PACKET_SUPPLY_SPEND = packets.total_spend;
const PACKET_PRICE        = packets.pricing.retail_per_packet;
const PACKET_MAX          = packets.production.max_packets_from_cardstock;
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
  soldOf?: (colorId: string) => number;
};

function ColorBreakdown({ colors, onBump, accentColor = T.blue, schoolHighlight, soldOf = () => 0 }: ColorBreakdownProps) {
  // Progress toward a target counts everything made, including what's sold.
  const madeOf = (id: string) => { const c = colors.find(x => x.id === id); return c ? c.count + soldOf(id) : 0; };
  return (
    <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 4 }}>
      {colors.map(c => {
        const produced   = c.count + soldOf(c.id);
        const atTarget   = (c.target ?? 0) > 0 && produced >= (c.target as number);
        const close      = (c.target ?? 0) > 0 && produced >= (c.target as number) * 0.6;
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
              {c.only && <OnlyPill fair={c.only} />}
            </span>
            {!!c.target && c.target > 0 && (
              <span style={{ fontSize: 10, color: countColor, fontWeight: 600, minWidth: 32, textAlign: "right" }}>
                {produced}/{c.target}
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
            Elementary colors (Dk Blue/Yellow): {madeOf("dkblue_yellow")} / {colors.find(c => c.id === "dkblue_yellow")?.target || 0}
          </div>
          <div style={{ padding: "8px 10px", borderRadius: 10, background: "rgba(248,113,113,0.12)", fontSize: 11, color: "#fca5a5", fontWeight: 600 }}>
            HS fair colors (Red/White): {madeOf("red_white")} / {colors.find(c => c.id === "red_white")?.target || 0}
          </div>
        </div>
      )}
    </div>
  );
}

const MIX_AND_MATCH: [string, string, string][] = [
  ["2 × $4 items", "$7", "save $1"],
  ["2 × $5–6 items", "$10", "save $1–2"],
  ["1 × $6 + 1 × $4", "$9", "save $1"],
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
    individual: "$14", bundle: "$12", save: "$2",
    color: "#7dd3fc",
  },
  {
    name: "School Spirit Pack",
    desc: "Perfect for the December elementary fair",
    items: ["Gecko", "Studley Star (sm)", "Crayon"],
    individual: "$14", bundle: "$12", save: "$2",
    color: "#7c9dff",
  },
  {
    name: "Holiday Pack",
    desc: "Holiday favorite",
    items: ["Santa", "Christmas Tree"],
    individual: "$9", bundle: "$8", save: "$1",
    color: "#34d399",
  },
  {
    name: "Animal Pack",
    desc: "Any 3 animal keychains",
    items: ["Your choice of 3 animals"],
    individual: "$15–18", bundle: "$14", save: "up to $4",
    color: "#fb923c",
  },
  {
    name: "Teacher Gift Set",
    desc: "Thoughtful back-to-school gift",
    items: ["Crayon", "Studley Star (sm)", "Ice Cream Cone"],
    individual: "$12", bundle: "$10", save: "$2",
    color: "#a78bfa",
  },
  {
    name: "Stocking Stuffer Set",
    desc: "Any 5 small keychains — great gift bag filler",
    items: ["Any 5 items $4–6 each"],
    individual: "$20–30", bundle: "$18", save: "up to $12",
    color: "#f87171",
  },
];

const FAIR_INFO: Record<Fair, { name: string; when: string; color: string }> = {
  nov: { name: "Nov fair", when: "Sat, Nov 21 · High School · 10am – 2pm", color: T.orange },
  dec: { name: "Dec fair", when: "Sat, Dec 12 · Elementary · 5:00 – 7:30pm", color: T.violet },
};

function OnlyPill({ fair }: { fair: Fair }) {
  const color = FAIR_INFO[fair].color;
  return (
    <span style={{ marginLeft: 6, padding: "1px 6px", borderRadius: 99, fontSize: 9, fontWeight: 600, letterSpacing: "0.04em", textTransform: "uppercase", color, background: `${color}22`, verticalAlign: "middle" }}>
      {fair === "dec" ? "Dec only" : "Nov only"}
    </span>
  );
}

type PackListData = {
  keychains: { id: string; name: string; count: number; colors: ColorOption[] }[];
  extras: { key: string; title: string; items: ColorOption[] }[];
  leaveHome: { name: string; count: number; only: Fair }[];
  total: number;
};

// Read-only "what goes in the wagon" view for one fair.
function PackingList({ fair, list, packets }: { fair: Fair; list: PackListData; packets: number }) {
  const info = FAIR_INFO[fair];
  const extrasTotal = list.extras.reduce((s, g) => s + g.items.reduce((t, c) => t + c.count, 0), 0);
  const row: CSSProperties = { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, padding: "8px 0", borderBottom: `1px solid ${T.line}` };
  return (
    <>
      <div className="cfd-card cfd-hero cfd-rise" style={{ ...rise(2), padding: "18px 20px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
          <div>
            <div style={{ fontSize: 10, letterSpacing: "0.14em", textTransform: "uppercase", color: info.color, fontWeight: 600, marginBottom: 4 }}>Pack for the {info.name}</div>
            <div style={{ fontSize: 12, color: T.sub }}>{info.when}</div>
          </div>
          <div style={{ textAlign: "right", flexShrink: 0 }}>
            <div style={{ fontSize: 36, fontWeight: 700, lineHeight: 1, letterSpacing: "-1px" }}>{list.total}</div>
            <div style={{ fontSize: 11, color: T.muted }}>keychains</div>
          </div>
        </div>
        <div style={{ fontSize: 12, color: T.sub, marginTop: 10 }}>
          + {extrasTotal} stickers, bookmarks &amp; ornaments · {packets} coloring packets
        </div>
      </div>

      {fair === "dec" && (
        <div className="cfd-panel cfd-rise" style={{ ...rise(3), padding: "10px 14px", fontSize: 12, color: T.sub, lineHeight: 1.5 }}>
          These are today's counts. After the Nov fair, lower the counts in <b>All stock</b> by what sold, and this list will show what's left to bring.
        </div>
      )}

      <div className="cfd-card cfd-rise" style={{ ...rise(4), padding: "14px 18px" }}>
        <CardTitle>Keychains</CardTitle>
        {list.keychains.map(k => (
          <div key={k.id} style={{ ...row, alignItems: "flex-start", flexDirection: "column", gap: 4 }}>
            <div style={{ display: "flex", justifyContent: "space-between", width: "100%" }}>
              <span style={{ fontSize: 13, fontWeight: 600 }}>{k.name}</span>
              <span style={{ fontSize: 14, fontWeight: 700 }}>{k.count}</span>
            </div>
            {k.colors.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 12px" }}>
                {k.colors.map(c => (
                  <span key={c.id} style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11, color: T.sub }}>
                    <ColorDots colors={c.colors} /> {c.label} <b style={{ color: "#fff" }}>×{c.count}</b>
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {(list.extras.length > 0 || packets > 0) && (
        <div className="cfd-card cfd-rise" style={{ ...rise(5), padding: "14px 18px" }}>
          <CardTitle>Other products</CardTitle>
          {list.extras.map(g => (
            <div key={g.key} style={{ ...row, alignItems: "flex-start", flexDirection: "column", gap: 4 }}>
              <div style={{ display: "flex", justifyContent: "space-between", width: "100%" }}>
                <span style={{ fontSize: 13, fontWeight: 600 }}>{g.title}</span>
                <span style={{ fontSize: 14, fontWeight: 700 }}>{g.items.reduce((t, c) => t + c.count, 0)}</span>
              </div>
              <div style={{ fontSize: 11, color: T.sub, lineHeight: 1.6 }}>
                {g.items.map(c => `${c.label} ×${c.count}`).join(" · ")}
              </div>
            </div>
          ))}
          {packets > 0 && (
            <div style={row}>
              <span style={{ fontSize: 13, fontWeight: 600 }}>Coloring packets</span>
              <span style={{ fontSize: 14, fontWeight: 700 }}>{packets}</span>
            </div>
          )}
        </div>
      )}

      {list.leaveHome.length > 0 && (
        <div className="cfd-card cfd-rise" style={{ ...rise(6), padding: "14px 18px" }}>
          <CardTitle sub="Saved for the other fair">Leave at home</CardTitle>
          {list.leaveHome.map(r => (
            <div key={r.name} style={row}>
              <span style={{ fontSize: 13, color: T.sub }}>{r.name}<OnlyPill fair={r.only} /></span>
              <span style={{ fontSize: 13, fontWeight: 600, color: T.muted }}>{r.count}</span>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

// ── Selling ──
type PayMethod = "cash" | "tap" | "venmo";
const PAY_METHODS: { id: PayMethod; label: string; icon: string; color: string }[] = [
  { id: "cash",  label: "Cash",  icon: "💵", color: T.green },
  { id: "tap",   label: "Tap",   icon: "💳", color: T.blue },
  { id: "venmo", label: "Venmo", icon: "📱", color: "#3d95ce" },
];

// Line keys say which stock to change: "k:<design>" (no colorways),
// "c:<design or an EXTRAS key>:<colorway>", or "packets".
type SaleLine = { key: string; name: string; qty: number; price: number };
// `total` is everything the customer paid; `tip` is the part of it above the item price.
type Sale = { id: string; at: string; method: PayMethod; lines: SaleLine[]; total: number; tip?: number };

type SellItem = { key: string; name: string; label: string; colors: string[]; price: number; stock: number; only?: Fair; deal?: Deal };
type SellGroup = { id: string; title: string; note?: string; items: SellItem[] };

// Processor fees per payment (Venmo business profile). Venmo app payments:
// 1.9% + $0.10 (a $7 sale nets $6.77). Tap = Venmo Tap to Pay: 2.29% + $0.10.
const FEES: Record<PayMethod, { pct: number; flat: number } | null> = {
  cash:  null,
  tap:   { pct: 0.0229, flat: 0.10 },
  venmo: { pct: 0.019, flat: 0.10 },
};
const feeOf = (s: Sale) => {
  const f = FEES[s.method];
  return f && s.total > 0 ? Math.round((s.total * f.pct + f.flat) * 100) / 100 : 0;
};

const money = (n: number) => `$${n.toFixed(2).replace(/\.00$/, "")}`;
const sameDay = (iso: string, d: Date) => new Date(iso).toDateString() === d.toDateString();

// Applies "n for $x" deals per pool; leftovers in a pool pay full price.
function priceWithDeals(lines: { item: SellItem; qty: number }[]) {
  let total = 0;
  const pools: Record<string, { qty: number; unit: number; deal: Deal }> = {};
  for (const { item, qty } of lines) {
    if (!item.deal) { total += qty * item.price; continue; }
    const p = pools[item.deal.pool] ??= { qty: 0, unit: item.price, deal: item.deal };
    p.qty += qty;
  }
  for (const p of Object.values(pools)) {
    total += Math.floor(p.qty / p.deal.n) * p.deal.price + (p.qty % p.deal.n) * p.unit;
  }
  return total;
}

type SellTabProps = {
  groups: SellGroup[];
  sales: Sale[];
  onSell: (lines: SaleLine[], method: PayMethod, total: number, tip: number) => void;
  onUndo: (id: string) => void;
};

function SellTab({ groups, sales, onSell, onUndo }: SellTabProps) {
  const [cart, setCart] = useState<Record<string, number>>({});
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [query, setQuery] = useState("");
  const [totalStr, setTotalStr] = useState<string | null>(null);
  const [showAllSales, setShowAllSales] = useState(false);

  const allItems = groups.flatMap(g => g.items);
  const byKey = Object.fromEntries(allItems.map(i => [i.key, i]));
  const cartLines = Object.entries(cart).filter(([k, q]) => q > 0 && byKey[k]).map(([k, q]) => ({ item: byKey[k], qty: q }));
  const cartCount = cartLines.reduce((s, l) => s + l.qty, 0);
  const fullPrice = cartLines.reduce((s, l) => s + l.qty * l.item.price, 0);
  const cartTotal = priceWithDeals(cartLines);
  const hasTbd    = cartLines.some(l => l.item.price === 0);
  const parsed    = totalStr === null ? cartTotal : parseFloat(totalStr);
  const total     = Number.isFinite(parsed) && parsed >= 0 ? parsed : cartTotal;

  function add(item: SellItem, delta: number) {
    setCart(c => {
      const q = Math.max(0, Math.min(item.stock, (c[item.key] || 0) + delta));
      return { ...c, [item.key]: q };
    });
    setTotalStr(null); // cart changed: go back to the computed total
  }
  function checkout(method: PayMethod) {
    if (cartLines.length === 0) return;
    const paid = Math.round(total * 100) / 100;
    // Paying more than the items cost is a tip (TBD-priced items can't tell, so no tip then).
    const tip  = hasTbd ? 0 : Math.max(0, Math.round((paid - cartTotal) * 100) / 100);
    onSell(cartLines.map(l => ({ key: l.item.key, name: l.item.name, qty: l.qty, price: l.item.price })), method, paid, tip);
    setCart({}); setTotalStr(null); setQuery("");
  }

  const today      = new Date();
  const todays     = sales.filter(s => sameDay(s.at, today));
  const sumBy      = (list: Sale[], m?: PayMethod) => list.filter(s => !m || s.method === m).reduce((t, s) => t + s.total, 0);
  const feesBy     = (list: Sale[], m?: PayMethod) => list.filter(s => !m || s.method === m).reduce((t, s) => t + feeOf(s), 0);
  const feesToday  = feesBy(todays);
  const tipsBy     = (list: Sale[]) => list.reduce((t, s) => t + (s.tip || 0), 0);
  const itemsSold  = (list: Sale[]) => list.reduce((t, s) => t + s.lines.reduce((u, l) => u + l.qty, 0), 0);
  const logList    = [...(showAllSales ? sales : todays)].reverse();

  const q = query.trim().toLowerCase();
  const shown = groups
    .map(g => ({ ...g, items: q ? g.items.filter(i => i.name.toLowerCase().includes(q)) : g.items }))
    .filter(g => g.items.length > 0);

  const row: CSSProperties = { display: "flex", alignItems: "center", gap: 10, padding: "9px 10px", borderRadius: 10, cursor: "pointer", userSelect: "none" };

  function itemRow(item: SellItem) {
    const inCart = cart[item.key] || 0;
    const left   = item.stock - inCart;
    const out    = item.stock === 0;
    return (
      <div key={item.key} onClick={() => !out && add(item, 1)} style={{ ...row, opacity: out ? 0.35 : 1, cursor: out ? "default" : "pointer", background: inCart ? "rgba(77,124,254,0.14)" : "rgba(255,255,255,0.03)" }}>
        <div style={{
          width: 22, height: 22, borderRadius: 6, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
          background: inCart ? T.blue : "transparent", border: inCart ? "none" : "1.5px solid rgba(255,255,255,0.25)",
          fontSize: 12, fontWeight: 800,
        }}>{inCart > 1 ? inCart : inCart ? "✓" : ""}</div>
        {item.colors.length > 0 && <ColorDots colors={item.colors} />}
        <span style={{ flex: 1, minWidth: 0, fontSize: 13, fontWeight: 500 }}>
          {item.label}{item.only && <OnlyPill fair={item.only} />}
        </span>
        <span style={{ fontSize: 11, color: out ? T.red : left <= 1 ? T.amber : T.muted, whiteSpace: "nowrap" }}>
          {out ? "sold out" : `${left} left`}
        </span>
        <span style={{ fontSize: 12, fontWeight: 600, minWidth: 30, textAlign: "right", color: item.price ? "#fff" : T.muted }}>
          {item.price ? money(item.price) : "TBD"}
        </span>
        {inCart > 0 && (
          <button className="cfd-btn cfd-btn-ghost" style={stepBtn(26)} onClick={e => { e.stopPropagation(); add(item, -1); }}>−</button>
        )}
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {/* Today's totals */}
      <div className="cfd-card cfd-hero cfd-rise" style={{ ...rise(1), padding: "18px 20px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 12 }}>
          <div>
            <div style={{ fontSize: 10, letterSpacing: "0.14em", textTransform: "uppercase", color: T.green, fontWeight: 600, marginBottom: 4 }}>Sold today</div>
            <div style={{ fontSize: 12, color: T.sub }}>{todays.length} sales · {itemsSold(todays)} items</div>
          </div>
          <div style={{ fontSize: 36, fontWeight: 700, lineHeight: 1, letterSpacing: "-1px", textShadow: "0 0 18px rgba(52,211,153,0.5)" }}>{money(sumBy(todays))}</div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginTop: 14 }}>
          {PAY_METHODS.map(m => (
            <div key={m.id} className="cfd-panel" style={{ padding: "8px 10px" }}>
              <div style={{ fontSize: 10, color: T.muted, textTransform: "uppercase", letterSpacing: "0.06em" }}>{m.icon} {m.label}</div>
              <div style={{ fontSize: 15, fontWeight: 700, marginTop: 2, color: m.color }}>{money(sumBy(todays, m.id))}</div>
              {feesBy(todays, m.id) > 0 && <div style={{ fontSize: 10, color: T.muted, marginTop: 2 }}>−{money(feesBy(todays, m.id))} fees</div>}
            </div>
          ))}
        </div>
        {(feesToday > 0 || tipsBy(todays) > 0) && (
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginTop: 10, color: T.sub }}>
            <span>
              {tipsBy(todays) > 0 && <>Tips <b style={{ color: T.amber }}>{money(tipsBy(todays))}</b>{feesToday > 0 && " · "}</>}
              {feesToday > 0 && <>Fees −{money(feesToday)}</>}
            </span>
            <span>You keep <b style={{ color: T.green }}>{money(sumBy(todays) - feesToday)}</b></span>
          </div>
        )}
        {sales.length > todays.length && (
          <div style={{ fontSize: 11, color: T.muted, marginTop: 10 }}>All fairs: {money(sumBy(sales))} · {itemsSold(sales)} items{feesBy(sales) > 0 && ` · ${money(sumBy(sales) - feesBy(sales))} after fees`}</div>
        )}
      </div>

      <input className="cfd-input cfd-rise" style={{ ...rise(2), padding: "10px 14px", borderRadius: 12, fontSize: 14 }}
        placeholder="Search items…" value={query} onChange={e => setQuery(e.target.value)} />

      {/* Item checklist */}
      {shown.map((g, i) => {
        const stock  = g.items.reduce((s, it) => s + it.stock, 0);
        const picked = g.items.reduce((s, it) => s + (cart[it.key] || 0), 0);
        const single = g.items.length === 1 && g.items[0].label === g.title;
        const isOpen = !!q || open[g.id];
        return (
          <div key={g.id} className="cfd-card cfd-rise" style={{ ...rise(3 + i), padding: "10px 12px" }}>
            {single ? itemRow(g.items[0]) : (<>
              <button className="cfd-btn" onClick={() => setOpen(o => ({ ...o, [g.id]: !o[g.id] }))}
                style={{ width: "100%", padding: "6px 4px", background: "transparent", justifyContent: "space-between", gap: 10 }}>
                <span style={{ fontSize: 14, fontWeight: 600, textAlign: "left" }}>
                  {g.title}
                  {g.note && <span style={{ marginLeft: 8, fontSize: 11, fontWeight: 500, color: T.green }}>{g.note}</span>}
                  {picked > 0 && <span style={{ marginLeft: 8, fontSize: 11, color: T.blue }}>{picked} in sale</span>}
                </span>
                <span style={{ fontSize: 11, color: T.muted }}>{stock} in stock {isOpen ? "▲" : "▼"}</span>
              </button>
              {isOpen && (
                <div style={{ display: "flex", flexDirection: "column", gap: 4, marginTop: 6 }}>
                  {g.items.map(itemRow)}
                </div>
              )}
            </>)}
          </div>
        );
      })}
      {shown.length === 0 && <div style={{ fontSize: 12, color: T.muted, textAlign: "center", padding: 12 }}>No items match “{query}”.</div>}

      {/* Sales log */}
      <div className="cfd-card cfd-rise" style={{ ...rise(6), padding: "14px 18px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
          <div style={{ fontSize: 15, fontWeight: 600 }}>{showAllSales ? "All sales" : "Today's sales"}</div>
          {sales.length > todays.length && (
            <button className="cfd-btn cfd-btn-ghost" style={{ padding: "4px 10px", borderRadius: 8, fontSize: 11 }} onClick={() => setShowAllSales(v => !v)}>
              {showAllSales ? "Today only" : "Show all"}
            </button>
          )}
        </div>
        {logList.length === 0 && <div style={{ fontSize: 12, color: T.muted }}>No sales yet. Check off items above, then tap how they paid.</div>}
        {logList.map(s => {
          const m = PAY_METHODS.find(p => p.id === s.method)!;
          const at = new Date(s.at);
          return (
            <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 0", borderBottom: `1px solid ${T.line}` }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 500 }}>{s.lines.map(l => l.qty > 1 ? `${l.name} ×${l.qty}` : l.name).join(", ")}</div>
                <div style={{ fontSize: 11, color: T.muted, marginTop: 2 }}>
                  {showAllSales && !sameDay(s.at, today) ? `${at.toLocaleDateString()} ` : ""}{at.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
                  <span style={{ marginLeft: 6, color: m.color, fontWeight: 600 }}>{m.icon} {m.label}</span>
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 14, fontWeight: 700 }}>{money(s.total)}</div>
                {!!s.tip && <div style={{ fontSize: 10, color: T.amber }}>incl. {money(s.tip)} tip</div>}
                {feeOf(s) > 0 && <div style={{ fontSize: 10, color: T.muted }}>−{money(feeOf(s))} fee</div>}
              </div>
              <button className="cfd-btn cfd-btn-ghost" style={{ padding: "4px 8px", borderRadius: 8, fontSize: 11 }}
                onClick={() => { if (confirm("Undo this sale and put the items back in stock?")) onUndo(s.id); }}>Undo</button>
            </div>
          );
        })}
      </div>

      {/* Checkout bar */}
      {cartCount > 0 && (
        <div className="cfd-card" style={{ position: "sticky", bottom: 12, zIndex: 5, padding: "12px 14px", border: `1px solid ${T.blue}`, boxShadow: "0 -6px 30px rgba(0,0,0,0.5)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{cartCount} item{cartCount === 1 ? "" : "s"}</div>
              <div style={{ fontSize: 11, color: hasTbd ? T.amber : T.muted }}>
                {hasTbd ? "Includes TBD-priced items: type the total"
                  : total > cartTotal ? `Includes ${money(Math.round((total - cartTotal) * 100) / 100)} tip`
                  : fullPrice > cartTotal ? `Deal applied · saves ${money(fullPrice - cartTotal)}`
                  : "Edit total for bundle deals"}
              </div>
            </div>
            <span style={{ fontSize: 18, fontWeight: 700 }}>$</span>
            <input className="cfd-input" type="number" inputMode="decimal" min={0} step="0.5"
              value={totalStr ?? String(cartTotal)} onChange={e => setTotalStr(e.target.value)}
              style={{ width: 80, height: 38, borderRadius: 10, textAlign: "center", fontSize: 18, fontWeight: 700 }} />
            <button className="cfd-btn cfd-btn-ghost" style={{ padding: "0 10px", height: 38, borderRadius: 10, fontSize: 12 }}
              onClick={() => { setCart({}); setTotalStr(null); }}>Clear</button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
            {PAY_METHODS.map(m => (
              <button key={m.id} className="cfd-btn" onClick={() => checkout(m.id)}
                style={{ height: 46, borderRadius: 12, background: m.color, color: "#0f1115", fontSize: 14, fontWeight: 700, gap: 6 }}>
                {m.icon} {m.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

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
  const [invView, setInvView] = useState<"all" | Fair>("all");
  const [novCl, setNovCl]       = useState<ChecklistItem[]>([...DEFAULT_NOV_CL]);
  const [decCl, setDecCl]       = useState<ChecklistItem[]>([...DEFAULT_DEC_CL]);
  const [packetsMade, setPacketsMade] = useState<number>(0);
  const [sales, setSales]       = useState<Sale[]>([]);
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
          if (d.packetsMade !== undefined) setPacketsMade(d.packetsMade as number);
          if (Array.isArray(d.sales)) setSales(d.sales);
        }
      } catch {
        // ignore load failures — dashboard falls back to defaults
      }
      setLoaded(true);
    })();
  }, []);

  type Saved = { made: Record<string, number>; colorData: Record<string, ColorOption[]>; novCl: ChecklistItem[]; decCl: ChecklistItem[]; packetsMade: number; sales: Sale[] };
  // Saves the full state, with `patch` replacing whatever just changed.
  async function persist(patch: Partial<Saved>) {
    const body: Saved = { made, colorData, novCl, decCl, packetsMade, sales, ...patch };
    try {
      await fetch("/api/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
    } catch {
      // ignore save failures
    }
  }

  function bump(id: string, delta: number) {
    const n = { ...made, [id]: Math.max(0, (made[id] || 0) + delta) };
    setMade(n); persist({ made: n });
  }
  function setVal(id: string, v: string) {
    const n = { ...made, [id]: Math.max(0, parseInt(v) || 0) };
    setMade(n); persist({ made: n });
  }
  function bumpColor(designId: string, colorId: string, delta: number) {
    const newColors = (colorData[designId] || []).map(c => c.id === colorId ? { ...c, count: Math.max(0, c.count + delta) } : c);
    const newTotal  = newColors.reduce((s, c) => s + c.count, 0);
    // Only keychain designs feed `made`; stickers live in colorData alone.
    const newMade   = DESIGNS.some(x => x.id === designId) ? { ...made, [designId]: newTotal } : made;
    const newCd     = { ...colorData, [designId]: newColors };
    setColorData(newCd);
    setMade(newMade);
    persist({ made: newMade, colorData: newCd });
  }
  function toggleColors(id: string) {
    setOpenColors(prev => ({ ...prev, [id]: !prev[id] }));
  }
  function toggleNov(id: string) {
    const n = novCl.map(i => i.id === id ? { ...i, done: !i.done } : i);
    setNovCl(n); persist({ novCl: n });
  }
  function toggleDec(id: string) {
    const n = decCl.map(i => i.id === id ? { ...i, done: !i.done } : i);
    setDecCl(n); persist({ decCl: n });
  }
  function bumpPackets(delta: number) {
    const n = Math.max(0, Math.min(PACKET_MAX, packetsMade + delta));
    setPacketsMade(n); persist({ packetsMade: n });
  }

  // Moves sold (sign -1) or returned (sign +1) items in or out of stock.
  function applyLines(lines: SaleLine[], sign: 1 | -1) {
    const m = { ...made }, cd = { ...colorData };
    let pm = packetsMade;
    for (const l of lines) {
      const [kind, a, b] = l.key.split(":");
      if (kind === "c" && cd[a]) {
        cd[a] = cd[a].map(c => c.id === b ? { ...c, count: Math.max(0, c.count + sign * l.qty) } : c);
        if (DESIGNS.some(x => x.id === a)) m[a] = cd[a].reduce((s, c) => s + c.count, 0);
      } else if (kind === "k") {
        m[a] = Math.max(0, (m[a] || 0) + sign * l.qty);
      } else if (kind === "packets") {
        pm = Math.max(0, pm + sign * l.qty);
      }
    }
    setMade(m); setColorData(cd); setPacketsMade(pm);
    return { made: m, colorData: cd, packetsMade: pm };
  }
  function recordSale(lines: SaleLine[], method: PayMethod, total: number, tip: number) {
    const sale: Sale = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, at: new Date().toISOString(), method, lines, total, ...(tip > 0 && { tip }) };
    const s = [...sales, sale];
    setSales(s); persist({ ...applyLines(lines, -1), sales: s });
  }
  function undoSale(id: string) {
    const sale = sales.find(x => x.id === id);
    if (!sale) return;
    const s = sales.filter(x => x.id !== id);
    setSales(s); persist({ ...applyLines(sale.lines, 1), sales: s });
  }

  // Everything sellable, grouped by design, with what's in stock right now.
  function sellGroups(): SellGroup[] {
    const keychains: SellGroup[] = DESIGNS.map(d => ({
      id: d.id, title: d.name,
      items: COLOR_DESIGNS.includes(d.id)
        ? (colorData[d.id] || []).map(c => ({ key: `c:${d.id}:${c.id}`, name: `${d.name} · ${c.label}`, label: c.label, colors: c.colors, price: d.fairPrice, stock: c.count, only: c.only ?? d.only }))
        : [{ key: `k:${d.id}`, name: d.name, label: d.name, colors: [], price: d.fairPrice, stock: made[d.id] || 0, only: d.only }],
    }));
    const extras: SellGroup[] = EXTRAS.map(x => ({
      id: x.key, title: x.title, note: x.note,
      items: (colorData[x.key] || []).map(c => ({ key: `c:${x.key}:${c.id}`, name: `${c.label} ${x.singular}`, label: c.label, colors: c.colors, price: x.price, stock: c.count, deal: x.deal })),
    }));
    const packetGroup: SellGroup = { id: "packets", title: "Coloring packet", items: [{ key: "packets", name: "Coloring packet", label: "Coloring packet", colors: [], price: PACKET_PRICE, stock: packetsMade }] };
    return [...keychains, ...extras, packetGroup];
  }

  // `made` is what's in stock now; selling lowers it. Production (goals,
  // supplies used, material cost) counts stock + sold.
  const soldBy: Record<string, number> = {};   // keys: design id, and "design:colorway"
  for (const sale of sales) for (const l of sale.lines) {
    const [kind, a, b] = l.key.split(":");
    if (kind !== "k" && kind !== "c") continue;
    soldBy[a] = (soldBy[a] || 0) + l.qty;
    if (kind === "c") soldBy[`${a}:${b}`] = (soldBy[`${a}:${b}`] || 0) + l.qty;
  }
  const producedOf = (id: string) => (made[id] || 0) + (soldBy[id] || 0);
  const inStock   = Object.values(made).reduce((a, b) => a + b, 0);
  const totalMade = DESIGNS.reduce((s, d) => s + producedOf(d.id), 0);
  const keychainsSold = totalMade - inStock;
  const bonus     = Math.max(0, totalMade - PRODUCTION_GOAL);
  const toGo      = Math.max(0, PRODUCTION_GOAL - totalMade);
  const beadsUsed = DESIGNS.reduce((s, d) => s + producedOf(d.id) * d.beads, 0);
  const cordUsed  = totalMade * 72;
  const beadsLeft = TOTAL_BEADS - beadsUsed;
  const cordLeft  = TOTAL_CORD_IN - cordUsed;
  const hwLeft    = TOTAL_HW - totalMade;
  const revenue   = DESIGNS.reduce((s, d) => s + (made[d.id] || 0) * d.fairPrice, 0);   // stock left
  const goalRevenue = DESIGNS.reduce((s, d) => s + d.target * d.fairPrice, 0);
  const matCost   = DESIGNS.reduce((s, d) => s + producedOf(d.id) * d.cost, 0);
  const profit        = revenue - matCost;
  const packetRevenue = packetsMade * PACKET_PRICE;
  const today     = new Date();
  const daysNov   = Math.max(0, Math.ceil((new Date("2026-11-21").getTime() - today.getTime()) / 86400000));
  const daysDec   = Math.max(0, Math.ceil((new Date("2026-12-12").getTime() - today.getTime()) / 86400000));
  const TABLE_FEES = 60 + 0; // Nov $60 + Dec free

  // Packing list for a fair: everything made, minus items reserved for the other fair.
  function packList(fair: Fair) {
    const forFair = (only?: Fair) => !only || only === fair;
    const keychains = DESIGNS.filter(d => forFair(d.only)).map(d => {
      const hasColors = COLOR_DESIGNS.includes(d.id);
      const colors = hasColors ? (colorData[d.id] || []).filter(c => forFair(c.only) && c.count > 0) : [];
      const count  = hasColors ? colors.reduce((s, c) => s + c.count, 0) : (made[d.id] || 0);
      return { id: d.id, name: d.name, count, colors };
    }).filter(r => r.count > 0);
    const extras = EXTRAS.map(({ key, title }) => ({
      key, title, items: (colorData[key] || []).filter(c => c.count > 0),
    })).filter(g => g.items.length > 0);
    const leaveHome = [
      ...DESIGNS.filter(d => !forFair(d.only)).map(d => ({ name: d.name, count: made[d.id] || 0, only: d.only as Fair })),
      ...DESIGNS.flatMap(d => (colorData[d.id] || []).filter(c => !forFair(c.only)).map(c => ({ name: `${d.name} · ${c.label}`, count: c.count, only: c.only as Fair }))),
    ].filter(r => r.count > 0);
    return { keychains, extras, leaveHome, total: keychains.reduce((s, r) => s + r.count, 0) };
  }

  const TABS = [
    { id: "overview",  label: "Overview"  },
    { id: "sell",      label: "🛒 Sell"   },
    { id: "inventory", label: "Inventory" },
    { id: "bundles",   label: "Bundles"   },
    { id: "fairs",     label: "Fairs"     },
    { id: "packets",   label: "📦 Packets" },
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
    {
      title: "December Elementary Fair", sub: "Holiday craft fair · Kids & families",
      strip: "linear-gradient(90deg,#7b5ee0,#9364f7)", color: T.violet,
      facts: [["Date","Dec 12, 2026"],["Hours","5:00 – 7:30pm"],["Table","Free"],["Fee","$0.00"]],
      breakEven: [["Table fee","$0.00"],["Keychains to break even","0 (no fee)"],["Actual revenue","$61 · 8 sales · 15 items"],["Profit after fee","$61"]],
      goalLabel: `Production goal: ${PRODUCTION_GOAL} total (final)`, value: totalMade, goal: PRODUCTION_GOAL,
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
                <div style={{ fontSize: 11, color: T.muted, marginTop: 3 }}>of {PRODUCTION_GOAL} keychains</div>
              </div>
            </div>
            <Bar value={totalMade} max={PRODUCTION_GOAL} h={8} />
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 7, fontSize: 11, color: T.sub }}>
              <span>{toGo > 0 ? `${Math.round((totalMade / PRODUCTION_GOAL) * 100)}% to goal` : "✓ Goal met"}</span>
              <span>{toGo > 0 ? `${toGo} remaining` : bonus > 0 ? `+${bonus} bonus` : `${inStock} in stock · ${keychainsSold} sold`}</span>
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
              <Chip label="Days to Nov fair"  value={daysNov}                  sub="Nov 21 · High School"   accent={T.orange} />
              <Chip label="Days to Dec fair"  value={daysDec}                  sub="Dec 12 · Elementary"     accent={T.violet} />
            </div>
            <div className="cfd-card cfd-rise" style={{ ...rise(2), padding: 18 }}>
              <CardTitle sub="Production is done for the year; anything new is bonus">Production Goal</CardTitle>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 6 }}>
                  <span style={{ fontWeight: 500 }}>Keychains made</span>
                  <span style={{ color: T.sub }}>{totalMade} / {PRODUCTION_GOAL}{bonus > 0 && <b style={{ color: T.green, marginLeft: 6 }}>+{bonus} bonus</b>}</span>
                </div>
                <Bar value={totalMade} max={PRODUCTION_GOAL} color={T.green} h={8} />
                <div style={{ fontSize: 11, color: T.muted, marginTop: 6 }}>{inStock} in stock · {keychainsSold} sold</div>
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
              <StatRow label="Material cost (made so far)"  value={`-$${matCost.toFixed(2)}`} />
              <StatRow label="Packet supplies"              value={`-$${PACKET_SUPPLY_SPEND.toFixed(2)}`} />
              <StatRow label="Table fees (Nov $60 + Dec free)"  value={`-$${TABLE_FEES.toFixed(2)}`} />
              <StatRow label="Keychain revenue if all sold" value={`$${revenue.toFixed(2)}`} />
              <StatRow label="Packet revenue assembled"     value={`$${packetRevenue.toFixed(2)}`} />
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 12, marginTop: 2 }}>
                <span style={{ fontSize: 13, fontWeight: 600 }}>Net profit potential</span>
                <span style={{ fontSize: 20, fontWeight: 700, color: T.green }}>${(profit + packetRevenue - PACKET_SUPPLY_SPEND - TABLE_FEES).toFixed(2)}</span>
              </div>
            </div>
          </div>
        )}

        {/* ══ SELL ══ */}
        {tab === "sell" && <SellTab groups={sellGroups()} sales={sales} onSell={recordSale} onUndo={undoSale} />}

        {/* ══ INVENTORY ══ */}
        {tab === "inventory" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div className="cfd-panel cfd-tabs cfd-rise" style={rise(1)}>
              {([["all", "All stock"], ["nov", "Nov fair"], ["dec", "Dec fair"]] as const).map(([id, label]) => (
                <button key={id} onClick={() => setInvView(id)}
                  className={`cfd-btn cfd-tab${invView === id ? " cfd-btn-primary" : ""}`}
                  style={invView === id ? { color: "#fff" } : undefined}>
                  {label}
                </button>
              ))}
            </div>

            {invView !== "all" && <PackingList key={invView} fair={invView} list={packList(invView)} packets={packetsMade} />}

            {invView === "all" && (<>
              <div className="cfd-rise" style={{ ...rise(1), fontSize: 12, color: T.muted, padding: "0 2px 2px" }}>Tap +/− or type to update. Designs with a color breakdown can be expanded.</div>
              {DESIGNS.map((d, i) => {
                const m         = made[d.id] || 0;          // in stock (editable)
                const dMade     = producedOf(d.id);         // stock + sold, for the goal
                const dSold     = soldBy[d.id] || 0;
                const hasColors = COLOR_DESIGNS.includes(d.id);
                const isOpen    = openColors[d.id];
                const safeColors = hasColors ? (colorData[d.id] || []) : [];
                const colorTotal = safeColors.reduce((s, c) => s + c.count, 0);
                const target    = d.target;
                const pct       = target > 0 ? Math.min(100, Math.round((dMade / target) * 100)) : 0;
                const barColor  = pct >= 100 ? T.green : pct >= 60 ? T.amber : T.red;
                const dProfit   = (d.fairPrice - d.cost).toFixed(2);

                return (
                  <div key={d.id} className="cfd-card cfd-rise" style={{ ...rise(2 + i), padding: "14px 16px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 15, fontWeight: 600 }}>{d.name}{d.only && <OnlyPill fair={d.only} />}</div>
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
                      <span>Made {dMade} of {target}{dSold > 0 && ` · ${dSold} sold`}</span>
                      <span style={{ color:barColor,fontWeight:600 }}>{dMade > target ? `+${dMade - target} bonus` : `${pct}%`}</span>
                    </div>
                    <Bar value={dMade} max={target} color={barColor} h={6} />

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
                            soldOf={colorId => soldBy[`${d.id}:${colorId}`] || 0}
                            accentColor={COLOR_ACCENTS[d.id] || T.blue}
                            schoolHighlight={d.id === "gecko"}
                          />
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Non-keychain products (separate from keychain totals) */}
              {EXTRAS.map(({ key, title, note }) => {
                const items = colorData[key] || [];
                const itemTotal = items.reduce((s, c) => s + c.count, 0);
                return (
                  <div key={key} className="cfd-card cfd-rise" style={{ ...rise(10), padding: "14px 16px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                      <div style={{ fontSize: 15, fontWeight: 600 }}>{title}</div>
                      <div style={{ fontSize: 13, fontWeight: 700 }}>{itemTotal} made</div>
                    </div>
                    <div style={{ fontSize: 11, color: T.muted, marginTop: 3 }}>{items.length} designs · {note} · not counted in keychain totals</div>
                    <div style={{ marginTop: 12 }}>
                      <button className="cfd-btn cfd-btn-ghost" onClick={() => toggleColors(key)} style={{
                        width:"100%",padding:"8px 12px",borderRadius:10,
                        fontSize:12,fontWeight:500,justifyContent:"space-between",
                      }}>
                        <span>Designs ({itemTotal} total)</span>
                        <span style={{ fontSize:10,color:T.muted }}>{openColors[key] ? "▲ hide" : "▼ show"}</span>
                      </button>
                      {openColors[key] && (
                        <ColorBreakdown
                          colors={items}
                          onBump={(colorId, delta) => bumpColor(key, colorId, delta)}
                          accentColor={T.blue}
                        />
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Totals */}
              <div className="cfd-card cfd-hero cfd-rise" style={{ ...rise(10), padding:"18px 20px" }}>
                <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center" }}>
                  <div>
                    <div style={{ fontSize:15,fontWeight:600 }}>Total Made</div>
                    <div style={{ fontSize:12,color:T.sub,marginTop:3 }}>
                      {toGo > 0 ? `${toGo} more to reach goal` : bonus > 0 ? `Goal met · +${bonus} bonus` : "Goal met"} · {inStock} in stock
                    </div>
                  </div>
                  <div style={{ textAlign:"right" }}>
                    <div style={{ fontSize:36,fontWeight:700,lineHeight:1,letterSpacing:"-1px",textShadow:"0 0 18px rgba(77,124,254,0.55)" }}>{totalMade}</div>
                    <div style={{ fontSize:11,color:T.muted }}>of {PRODUCTION_GOAL}</div>
                  </div>
                </div>
              </div>
            </>)}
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
                  <div style={{ fontSize:11,color:T.muted,marginTop:5 }}>{f.value} / {f.goal} made{f.value > f.goal ? ` · +${f.value - f.goal} bonus` : ""}</div>
                </div>
              </div>
            ))}

            {/* Combined sell-out projections */}
            <div className="cfd-card cfd-rise" style={{ ...rise(3), padding: 18 }}>
              <CardTitle sub={`Assumes all ${PRODUCTION_GOAL} keychains + 50 packets sold`}>Combined Projections (sell-out)</CardTitle>
              {[
                ["Table fees (Nov $60 + Dec free)",     `-$${TABLE_FEES.toFixed(2)}`],
                ["Keychain supplies",               `-$${SUPPLY_SPEND.toFixed(2)}`],
                ["Packet supplies",                 `-$${PACKET_SUPPLY_SPEND.toFixed(2)}`],
                [`Keychain revenue (all ${PRODUCTION_GOAL} sold)`, `~$${goalRevenue.toLocaleString()}`],
                ["Packet revenue (all 50 sold)",    `$${(PACKET_MAX * PACKET_PRICE).toFixed(2)}`],
              ].map(([k, v]) => <StatRow key={k} label={k} value={v} />)}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 12, marginTop: 2 }}>
                <span style={{ fontSize: 13, fontWeight: 600 }}>Estimated net profit</span>
                <span style={{ fontSize: 20, fontWeight: 700, color: T.green }}>~${Math.round(goalRevenue + PACKET_MAX * PACKET_PRICE - SUPPLY_SPEND - PACKET_SUPPLY_SPEND - TABLE_FEES).toLocaleString()}</span>
              </div>
            </div>
          </div>
        )}

        {/* ══ PACKETS ══ */}
        {tab === "packets" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>

            {/* Counter */}
            <div className="cfd-card cfd-rise" style={{ ...rise(1), padding: 18 }}>
              <CardTitle sub={`${PACKET_MAX} max · ${PACKET_MAX - packetsMade} remaining`}>Coloring Packets Made</CardTitle>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                <button className="cfd-btn cfd-btn-ghost" onClick={() => bumpPackets(-1)} style={stepBtn(44)}>−</button>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 56, fontWeight: 700, lineHeight: 1, letterSpacing: "-2px", textShadow: "0 0 18px rgba(52,211,153,0.55)" }}>{packetsMade}</div>
                  <div style={{ fontSize: 11, color: T.muted, marginTop: 4 }}>of {PACKET_MAX} packets</div>
                </div>
                <button className="cfd-btn" onClick={() => bumpPackets(1)} style={{ ...stepBtn(44), background: T.green }}>+</button>
              </div>
              <Bar value={packetsMade} max={PACKET_MAX} color={T.green} h={8} />
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 7, fontSize: 11, color: T.sub }}>
                <span>{Math.round((packetsMade / PACKET_MAX) * 100)}% assembled</span>
                <span>${packetRevenue.toFixed(2)} revenue assembled</span>
              </div>
            </div>

            {/* Contents */}
            <div className="cfd-card cfd-rise" style={{ ...rise(2), padding: 18 }}>
              <CardTitle>Packet Contents</CardTitle>
              <StatRow label="Pages per packet"  value="6 (5×7 in)" />
              <StatRow label="Sheets of cardstock" value="3 per packet" />
              <StatRow label="Crayons"            value="5 per packet" />
              <StatRow label="Packaging"          value="5.5×7.5 in self-seal bag" />
              <StatRow label="Themes"             value="Holiday/winter · Animals" />
              <StatRow label="Packets per theme"  value="25 each" />
            </div>

            {/* Financials */}
            <div className="cfd-card cfd-rise" style={{ ...rise(3), padding: 18 }}>
              <CardTitle>Packet Financials</CardTitle>
              <StatRow label="Supply spend (cardstock + bags)" value={`-$${PACKET_SUPPLY_SPEND.toFixed(2)}`} />
              <StatRow label="Retail price per packet"         value={`$${PACKET_PRICE.toFixed(2)}`} />
              <StatRow label="Revenue assembled so far"        value={`$${packetRevenue.toFixed(2)}`} />
              <StatRow label="Revenue if all 50 sold"          value={`$${(PACKET_MAX * PACKET_PRICE).toFixed(2)}`} />
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 12, marginTop: 2 }}>
                <span style={{ fontSize: 13, fontWeight: 600 }}>Net if all 50 sold</span>
                <span style={{ fontSize: 20, fontWeight: 700, color: T.green }}>${(PACKET_MAX * PACKET_PRICE - PACKET_SUPPLY_SPEND).toFixed(2)}</span>
              </div>
            </div>

            {/* Supply usage */}
            <div className="cfd-card cfd-rise" style={{ ...rise(4), padding: 18 }}>
              <CardTitle>Supply Usage</CardTitle>
              {[
                { label: "Cardstock",  used: packetsMade * 3, total: 150, unit: "sheets" },
                { label: "Large bags", used: packetsMade,      total: 150, unit: "bags"   },
                { label: "Small bags", used: packetsMade * 5,  total: 200, unit: "bags"   },
              ].map(s => (
                <div key={s.label} style={{ marginBottom: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 5 }}>
                    <span style={{ fontWeight: 500 }}>{s.label}</span>
                    <span style={{ color: T.muted }}>{s.used} / {s.total} {s.unit}</span>
                  </div>
                  <Bar value={s.used} max={s.total} color={T.green} h={7} />
                </div>
              ))}
            </div>

          </div>
        )}

        {/* ══ CHECKLIST ══ */}
        {tab === "checklist" && (
          <div style={{ display:"flex",flexDirection:"column",gap:14 }}>
            {[
              { title:"November Fair Prep",list:novCl,toggle:toggleNov,color:T.orange },
              { title:"December Fair Prep", list:decCl,toggle:toggleDec,color:T.violet },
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
