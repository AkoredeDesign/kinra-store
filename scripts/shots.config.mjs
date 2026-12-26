// Screenshot sets for npm run shots -- <name>. At most 6 per set.
// size: phone | tablet | laptop | desktop. selector: capture that whole
// element (even if taller than the screen) instead of the viewport.
export const sizes = {
  phone: { width: 390, height: 844 },
  tablet: { width: 768, height: 1024 },
  laptop: { width: 1280, height: 800 },
  desktop: { width: 1440, height: 900 },
};

/** Sets of pages that are a 404 in production. */
export const devSets = ["phase-1a", "phase-1a-r2"];

export const shots = {
  "phase-0": [
    { name: "home", path: "/", size: "phone" },
    { name: "home", path: "/", size: "laptop" },
    { name: "wordmark", path: "/", size: "laptop", selector: "h1" },
  ],
  "phase-1a": [
    { name: "headlines-1-3", path: "/dev/fonts", size: "desktop", selector: "#headlines-1" },
    { name: "headlines-4-6", path: "/dev/fonts", size: "desktop", selector: "#headlines-2" },
    { name: "wordmarks", path: "/dev/fonts", size: "desktop", selector: "#wordmarks" },
    { name: "body-fonts", path: "/dev/fonts", size: "desktop", selector: "#bodies" },
    { name: "preview", path: "/dev/fonts", size: "phone", selector: "#preview" },
  ],
  "phase-1a-r2": [
    { name: "hero-scale", path: "/dev/fonts", size: "desktop", selector: "#hero-scale" },
    { name: "illume-and-section-headings", path: "/dev/fonts", size: "desktop", selector: "#illume" },
    { name: "preview", path: "/dev/fonts?h=noto-serif-display", size: "phone", selector: "#preview" },
  ],
};
