import type { Review } from "./types";

/** Shown wherever reviews are: they are invented. */
export const REVIEWS_LABEL = "Sample reviews, concept store";

/** By product slug. */
export const reviews: Record<string, Review[]> = {
  mira: [
    { author: "Amara O.", rating: 5, title: "The waistband lies flat", body: "It stays smooth under a fitted top. I like how plain the front is.", size: "m", fit: "true to size" },
    { author: "Helen P.", rating: 4, title: "Good length", body: "Full length on me at 172 cm. The black is deep and matte.", size: "l", fit: "true to size" },
    { author: "Ines R.", rating: 5, title: "Quiet and simple", body: "No logo, no extra seams. That is what I wanted.", size: "s", fit: "true to size" },
    { author: "Joanna K.", rating: 3, title: "Long on me", body: "I am 158 cm and they gather a little at the ankle. The waist fits well.", size: "xs", fit: "runs large" },
    { author: "Tolu A.", rating: 4, title: "Soft and close", body: "Close without pinching. I wear them to class and then for the rest of the day.", size: "m", fit: "true to size" },
  ],
  sola: [
    { author: "Bea L.", rating: 5, title: "Right length for me", body: "They stop just above the ankle, as pictured. The hem is neat.", size: "s", fit: "true to size" },
    { author: "Chidi N.", rating: 4, title: "Nice side seam", body: "The seam down the leg is a small detail, but I notice it every time.", size: "m", fit: "true to size" },
    { author: "Marta V.", rating: 4, title: "A little snug at first", body: "I am between sizes and went up. The larger one is comfortable.", size: "l", fit: "runs small" },
    { author: "Priya S.", rating: 5, title: "Easy to wear", body: "High at the waist and smooth all the way down. I bought the champagne too.", size: "m", fit: "true to size" },
  ],
  vesna: [
    { author: "Odile M.", rating: 5, title: "A real flare", body: "The leg opens properly from the knee. It moves well when I walk.", size: "m", fit: "true to size" },
    { author: "Grace T.", rating: 4, title: "Lovely shape", body: "Close at the top and wide at the hem. I wear them with flat shoes and they just clear the floor.", size: "s", fit: "true to size" },
    { author: "Ngozi E.", rating: 3, title: "Too long for me", body: "I had to take up the hem. The fit at the waist is good.", size: "s", fit: "runs large" },
    { author: "Laura B.", rating: 5, title: "Graphite is a soft grey", body: "Dark, but clearly not black. It goes with most of what I own.", size: "l", fit: "true to size" },
    { author: "Yuki H.", rating: 4, title: "Good for slow days", body: "I put them on for stretching and keep them on at home.", size: "xs", fit: "true to size" },
    { author: "Dana F.", rating: 4, title: "Neat waistband", body: "Wide and flat, with nothing to adjust.", size: "xl", fit: "true to size" },
  ],
  linea: [
    { author: "Simone A.", rating: 5, title: "Clean racerback", body: "The back is simple and leaves my shoulders free. The band is wide and flat.", size: "s", fit: "true to size" },
    { author: "Kemi B.", rating: 4, title: "Firm, in a good way", body: "It takes a moment to pull on. Once on, it is comfortable.", size: "m", fit: "runs small" },
    { author: "Rosa D.", rating: 4, title: "Nice neckline", body: "The scoop is lower than I expected, and I like it.", size: "m", fit: "true to size" },
    { author: "Hanna W.", rating: 3, title: "Go up a size", body: "My usual size was tight at the band. The next one up fits.", size: "l", fit: "runs small" },
    { author: "Aisha Y.", rating: 5, title: "I bought the ivory as well", body: "A warm white, not a bright one. It looks good with grey.", size: "s", fit: "true to size" },
  ],
  odessa: [
    { author: "Nora C.", rating: 5, title: "Soft and simple", body: "Wide straps and a neat hem. I wear it under an open shirt.", size: "s", fit: "true to size" },
    { author: "Efua K.", rating: 4, title: "Cropped, as shown", body: "It ends above my waistband and leaves a small gap. That is how it looks in the photos too.", size: "m", fit: "true to size" },
    { author: "Paula G.", rating: 4, title: "Good scoop back", body: "The back is as open as the front. A nice change from a racerback.", size: "l", fit: "true to size" },
    { author: "Mei L.", rating: 3, title: "Shorter than I like", body: "The fit is fine, but I would like a few more centimetres.", size: "xs", fit: "true to size" },
  ],
  calla: [
    { author: "Zainab I.", rating: 5, title: "The cuffs", body: "They reach over my hands and the thumb opening sits in the right place.", size: "m", fit: "true to size" },
    { author: "Clara N.", rating: 5, title: "Fine rib, soft feel", body: "The rib is very fine and only shows up close. The champagne is a warm sand colour.", size: "s", fit: "true to size" },
    { author: "Ruth J.", rating: 4, title: "Close fit", body: "It follows the body, so I went up one size for a little more room.", size: "l", fit: "runs small" },
    { author: "Tessa Q.", rating: 4, title: "Good with a high waist", body: "The length meets my leggings exactly. With low trousers it would be short.", size: "s", fit: "true to size" },
    { author: "Ada U.", rating: 4, title: "Long sleeves at last", body: "I have long arms and these are long enough.", size: "m", fit: "true to size" },
  ],
  ione: [
    { author: "Maya F.", rating: 5, title: "Both pieces fit", body: "I wear the same size in each and did not need to exchange anything.", size: "m", fit: "true to size" },
    { author: "Bisi O.", rating: 4, title: "One colour, head to ankle", body: "The two blacks match. It looks considered without any effort.", size: "l", fit: "true to size" },
    { author: "Elena S.", rating: 4, title: "I wear them apart too", body: "The legging goes with everything. The bra is good under a loose top.", size: "s", fit: "true to size" },
    { author: "Katrin H.", rating: 3, title: "Bra smaller than legging", body: "The legging is my size, but the bra is a little tight.", size: "m", fit: "runs small" },
    { author: "Lola A.", rating: 5, title: "The ivory is warm", body: "Soft and creamy rather than white. I am careful where I sit.", size: "s", fit: "true to size" },
  ],
  thalia: [
    { author: "Ivy R.", rating: 5, title: "I like the collar", body: "It stands up when the zip is closed and folds back when it is open.", size: "s", fit: "true to size" },
    { author: "Folake M.", rating: 4, title: "Short stops mid-thigh", body: "A good length for me. The waistband is high and flat.", size: "l", fit: "true to size" },
    { author: "Anna Z.", rating: 4, title: "Neat zip", body: "It runs smoothly and is the same colour as the top.", size: "m", fit: "true to size" },
    { author: "Carmen D.", rating: 4, title: "Fitted sleeves", body: "The sleeves are close on the arm. I took one size up and it is right.", size: "m", fit: "runs small" },
    { author: "Wendy T.", rating: 5, title: "Wear it closed or open", body: "Closed for a walk, open over a bra at home.", size: "xl", fit: "true to size" },
    { author: "Jude E.", rating: 3, title: "Top is quite short", body: "It ends right at the waistband. I like the short more than the top.", size: "s", fit: "true to size" },
  ],
  elara: [
    { author: "Sofia B.", rating: 5, title: "The square neckline", body: "Simple and a little different. The straps are wide and lie flat.", size: "m", fit: "true to size" },
    { author: "Halima D.", rating: 5, title: "Graphite set", body: "A dark, even grey in both pieces. I like it more than black.", size: "l", fit: "true to size" },
    { author: "Greta P.", rating: 4, title: "Deep band", body: "The band on the bra is deeper than on others I own. It feels secure.", size: "s", fit: "true to size" },
    { author: "Nia W.", rating: 4, title: "Long enough", body: "The legging reaches my ankle at 175 cm.", size: "m", fit: "true to size" },
  ],
  noor: [
    { author: "Cecile A.", rating: 5, title: "A jacket with a waist", body: "The seams give it a shape. It does not look like a sweatshirt.", size: "s", fit: "true to size" },
    { author: "Uche I.", rating: 4, title: "Close, so check your size", body: "It is meant to be fitted. I went up to wear a top under it.", size: "l", fit: "runs small" },
    { author: "Marie K.", rating: 5, title: "Thumb openings", body: "The sleeves stay over my hands. The collar is a good height.", size: "m", fit: "true to size" },
    { author: "Bola S.", rating: 4, title: "Ends at the hip", body: "Just the right length over leggings. I wear it half open.", size: "m", fit: "true to size" },
    { author: "Freya N.", rating: 4, title: "Plain and smart", body: "No logo and no contrast zip. I also wear it to work.", size: "s", fit: "true to size" },
  ],
  saskia: [
    { author: "Tara M.", rating: 5, title: "Soft and roomy", body: "Loose in the leg and neat at the ankle. I wear them most evenings.", size: "m", fit: "true to size" },
    { author: "Olivia J.", rating: 4, title: "High waist on a jogger", body: "It sits higher than most joggers I have. I like it with a short top.", size: "s", fit: "true to size" },
    { author: "Ebele C.", rating: 3, title: "Roomier than expected", body: "I could have taken one size down. The cuffs are good.", size: "l", fit: "runs large" },
    { author: "Sanne V.", rating: 5, title: "Good cuffs", body: "They hold the hem at the ankle, just above my sneakers.", size: "m", fit: "true to size" },
    { author: "Rita G.", rating: 4, title: "Dark, soft grey", body: "The graphite is close to charcoal. It goes with black and with white.", size: "xl", fit: "true to size" },
  ],
  wren: [
    { author: "Isla H.", rating: 5, title: "Easy to throw on", body: "No buttons, no zip. It hangs well over a bra and leggings.", size: "s", fit: "true to size" },
    { author: "Amina Z.", rating: 4, title: "Lovely drape", body: "Light and loose, with a cuff that keeps the sleeve in place.", size: "m", fit: "true to size" },
    { author: "Petra L.", rating: 4, title: "Loose on purpose", body: "I took my usual size and there is plenty of room.", size: "m", fit: "runs large" },
    { author: "Dunni F.", rating: 5, title: "Covers enough", body: "It falls to the top of my thigh. I wear it on the way home from class.", size: "l", fit: "true to size" },
    { author: "Vera S.", rating: 3, title: "I wanted a tie", body: "It is open by design, but I would like a way to close it.", size: "s", fit: "true to size" },
  ],
};
