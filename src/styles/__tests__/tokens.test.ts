import tokens, { colors as colorTokens, fontFamily } from "../tokens";

/**
 * The brand rules for color live in the web repository's DESIGN.md
 * ("DistriLux — Brand guidelines 1.0"): one palette, red only for errors, no
 * green or yellow, and every text pair readable (WCAG AA, 4.5:1).
 */

const PALETTE = {
  marinho: "#0E2A5C",
  capibaribe: "#1D4FB8",
  celeste: "#3E8BF0",
  bruma: "#BCD3F5",
  porcelana: "#F1F5FC",
  nevoa: "#D6DFEE",
  ardosia: "#4A5A78",
  pitanga: "#C62839",
  white: "#FFFFFF",
  errorBackground: "#FCE6E9",
  // Field outline of DESIGN.md: Névoa is too faint for the 3:1 an outline needs.
  input: "#7C8BA8",
};

type ColorTree = { [name: string]: string | ColorTree };

/** `{ ink: { DEFAULT, muted } }` → `{ ink, "ink-muted" }`, like Tailwind. */
function flatten(tree: ColorTree, prefix = ""): Record<string, string> {
  return Object.entries(tree).reduce<Record<string, string>>(
    (flat, [key, value]) => {
      const name =
        key === "DEFAULT" ? prefix : prefix ? `${prefix}-${key}` : key;
      if (typeof value === "string") return { ...flat, [name]: value };
      return { ...flat, ...flatten(value, name) };
    },
    {},
  );
}

const colors = flatten(colorTokens as ColorTree);

function color(name: string) {
  const value = colors[name];
  if (!value) throw new Error(`Missing color token "${name}"`);
  return value;
}

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.03928
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(foreground: string, background: string) {
  const [light, dark] = [luminance(foreground), luminance(background)].sort(
    (a, b) => b - a,
  );
  return (light + 0.05) / (dark + 0.05);
}

describe("color tokens", () => {
  it("offers only palette colors, white and the error background", () => {
    const allowed = Object.values(PALETTE);

    for (const value of Object.values(colors)) {
      expect(allowed).toContain(value.toUpperCase());
    }
  });

  it("offers no success or warning color", () => {
    const names = Object.keys(colors);

    expect(names.filter((name) => /success|warning/.test(name))).toEqual([]);
  });

  it("uses Pitanga for errors", () => {
    expect(color("danger").toUpperCase()).toBe(PALETTE.pitanga);
    expect(color("danger-surface").toUpperCase()).toBe(PALETTE.errorBackground);
  });

  it.each([
    ["ink", "background"],
    ["ink", "surface"],
    ["ink-muted", "background"],
    ["ink-muted", "surface"],
    ["ink-inverse", "brand"],
    ["danger", "surface"],
    ["danger", "danger-surface"],
    ["on-disabled", "disabled"],
  ])("%s on %s has a contrast of at least 4.5:1", (text, background) => {
    expect(contrast(color(text), color(background))).toBeGreaterThanOrEqual(
      4.5,
    );
  });
});

describe("font tokens", () => {
  // Tailwind's own font-weight class names. A face named like one of them
  // would set the face and a weight together, which Android may draw as a
  // synthetic bold or in the system font.
  const WEIGHT_NAMES = [
    "thin",
    "extralight",
    "light",
    "normal",
    "medium",
    "semibold",
    "bold",
    "extrabold",
    "black",
  ];

  it("names each Inter face apart from the font-weight classes", () => {
    expect(fontFamily).toEqual({
      "sans-light": ["Inter_300Light"],
      sans: ["Inter_400Regular"],
      "sans-medium": ["Inter_500Medium"],
      "sans-semibold": ["Inter_600SemiBold"],
      "sans-bold": ["Inter_700Bold"],
    });
    for (const name of Object.keys(fontFamily)) {
      expect(WEIGHT_NAMES).not.toContain(name);
    }
  });
});

describe("field outline", () => {
  it.each(["surface", "background"])(
    "outlines fields with at least 3:1 against the %s",
    (background) => {
      expect(
        contrast(color("input"), color(background)),
      ).toBeGreaterThanOrEqual(3);
    },
  );
});

describe("disabled colors", () => {
  it("fills disabled controls with Névoa and writes them in Ardósia", () => {
    expect(color("disabled").toUpperCase()).toBe(PALETTE.nevoa);
    expect(color("on-disabled").toUpperCase()).toBe(PALETTE.ardosia);
  });
});

describe("type scale", () => {
  // Read through the default export: the named export arrives with the scale.
  const { fontSize } = tokens as typeof tokens & {
    fontSize?: Record<string, unknown>;
  };

  it("offers exactly the five sizes of the DESIGN.md scale", () => {
    expect(fontSize).toEqual({
      "title-1": ["32px", { lineHeight: "40px" }],
      "title-2": ["24px", { lineHeight: "32px" }],
      "title-3": ["16px", { lineHeight: "24px" }],
      body: ["15px", { lineHeight: "24px" }],
      caption: ["12px", { lineHeight: "16px" }],
    });
  });
});
