/**
 * Art direction for generated key art. Keys must match series slugs (from Drive
 * folder names), Secrets+ production slugs, and page names used by the UI.
 * Edit a prompt and re-run `npm run art -- --force --only=<key>` to regenerate.
 */

const STYLE =
  "Photorealistic cinematic film still from an epic biblical motion picture, shot on ARRI Alexa with anamorphic lenses, " +
  "dramatic chiaroscuro lighting, volumetric god rays, atmospheric haze, rich colour grade of burnished gold, deep teal and ember, " +
  "shallow depth of field, ultra-detailed 8K, reverent and awe-inspiring. " +
  "Absolutely no text, letters, captions, titles, logos, signatures or watermarks.";

const POSTER =
  "Vertical movie-poster composition: the main subject fills the upper two-thirds; the bottom third fades into deep shadow, left clear for a title.";
const BACKDROP =
  "Widescreen cinematic establishing shot: the main subject sits in the right half; the left third is darker open space, left clear for a title.";

const SERIES = {
  "the-return-of-melchizedek":
    "A majestic ancient priest-king in white linen and gold robes stands on a hilltop above the walled city of Salem at dawn, offering bread and a golden cup of wine, a crown of light around him, sun rays breaking through storm clouds.",
  "the-days-of-noah":
    "A colossal wooden ark on a mountainside under a storm-black sky split by lightning, rain sweeping across the land, towering shadowy giants silhouetted on distant ridges, a single warm lantern glowing in the ark's doorway.",
  "comic-book-issues":
    "Bold graphic-novel illustration with ink lines and halftone texture: inside a candlelit church, dark smoky tendrils creep across the pews toward a lone young believer who holds up a glowing Bible that pushes back the darkness.",
  "meditation-series":
    "A lone robed figure sits on a rock in the Judean wilderness at night beneath a vast river of stars, an open scroll glowing softly in their lap, a still pool reflecting the sky, peaceful and contemplative.",
  "unmasking-the-devil-series":
    "An ornate golden mask cracked in two lying on black obsidian; behind it a fallen angel with burning, tattered wings recedes into darkness while a pure shaft of heavenly light falls on the broken mask.",
  "word-of-god-series":
    "An ancient leather-bound Bible open on a stone altar, golden light pouring upward from its pages and forming the shape of a radiant double-edged sword, dust motes floating in a dark stone sanctuary.",
  "heis-series":
    "Sacred cosmic vision: countless golden threads of light from across a deep indigo universe converge into one brilliant radiant point, subtle sacred geometry, nebula clouds, sense of perfect unity.",
  others:
    "A vast ancient library carved into rock, shelves of scrolls and codices rising into darkness, candlelight and a single shaft of sunlight falling on a reading desk with an open manuscript.",
  "abrahamic-series":
    "Abraham, an elderly bearded patriarch in desert robes, stands outside his tents at night gazing up at an overwhelming ocean of stars over the desert, camels resting nearby, a sense of promise and destiny.",
  "books-by-tinotenda-gwiriri":
    "A stack of beautiful leather-bound books with gold-embossed spines on a dark wooden desk beside a quill, inkwell and lit candle, an open journal with handwritten notes, warm intimate light.",
  specials:
    "A sealed ancient scroll with seven glowing wax seals floats inside a hidden stone vault, luminous encrypted golden glyphs orbiting it, a beam of light from above — the mystery of hidden things revealed.",
};

const PRODUCTIONS = {
  "return-of-melchizedek":
    "High-end 3D animated film still: a radiant priest-king with a golden staff walks out of a blinding portal of light onto an ancient hilltop, cloak flowing, a crowd of awestruck villagers below.",
  "days-of-noah":
    "High-end 3D animated feature still: Noah and his family stand at the door of the giant ark as the first torrential rains fall, animals walking up the ramp in pairs, dramatic stormy sky.",
  "church-witchcraft":
    "Motion-comic panel art with bold inks and halftone shading: a hooded figure casting shadowy spells across a church congregation while a young hero with a glowing Bible stands defiant.",
  "unmasking-the-devil":
    "Stylized dark animated-series still: a giant shadowy serpent coiled around a cracked golden mask in a ruined throne room, a beam of light breaking through the ceiling.",
  "little-seekers":
    "Bright, joyful 3D cartoon for children: three curious kids with a lantern explore a sunny ancient village and discover a glowing scroll hidden in a clay jar, colorful and friendly, Pixar-like charm.",
  "the-word":
    "Artistic short-film still: a person asleep with an open Bible on their chest under a window of moonlight, golden words of light drifting up from the pages like fireflies.",
};

const PAGES = {
  home: "Panoramic view of ancient Jerusalem at golden hour from the Mount of Olives, the temple glowing, god rays piercing dramatic clouds, birds in the sky.",
  library: "An endless candlelit hall of ancient scrolls and books, warm golden light, mysterious and inviting.",
  study:
    "Macro close-up of an ancient Hebrew scroll and a Greek codex under candlelight, a brass magnifying glass, dust in the light beams, scholarly and mysterious.",
  games:
    "Golden game pieces shaped like ancient tokens and dice on a carved stone game board beside scrolls and an oil lamp, playful yet ancient, warm light.",
  "secrets-plus":
    "A grand dark cinema hall with a beam of projector light cutting through haze toward a huge screen showing a glowing biblical sunrise over mountains, silhouettes of an audience.",
  login: "A quiet desert at night under a dense Milky Way, a lone lit tent with a warm doorway glowing, peaceful and welcoming.",
};

function job(group, key, kind, scene) {
  const framing = kind === "poster" ? POSTER : BACKDROP;
  const id = group === "series" ? key : `${group}-${key}`;
  return { group, key, kind, id, prompt: `${scene} ${framing} ${STYLE}` };
}

export const JOBS = [
  ...Object.entries(SERIES).flatMap(([key, scene]) => [
    job("series", key, "poster", scene),
    job("series", key, "backdrop", scene),
  ]),
  ...Object.entries(PRODUCTIONS).map(([key, scene]) => job("productions", key, "backdrop", scene)),
  ...Object.entries(PAGES).map(([key, scene]) => job("pages", key, "backdrop", scene)),
];
