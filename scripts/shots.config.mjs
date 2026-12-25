// Screenshot sets for npm run shots -- <name>. At most 6 per set.
// size: phone | tablet | laptop | desktop. selector: capture that whole
// element (even if taller than the screen) instead of the viewport.
export const sizes = {
  phone: { width: 390, height: 844 },
  tablet: { width: 768, height: 1024 },
  laptop: { width: 1280, height: 800 },
  desktop: { width: 1440, height: 900 },
};

export const shots = {
  "phase-0": [
    { name: "home", path: "/", size: "phone" },
    { name: "home", path: "/", size: "laptop" },
    { name: "wordmark", path: "/", size: "laptop", selector: "h1" },
  ],
};
