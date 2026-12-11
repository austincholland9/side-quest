// Draws the app icons into public/icons. Run: node scripts/make-icons.mjs
import sharp from "sharp";

// The quest pin: pink teardrop with a navy heart, on the app's navy.
const pin = `
  <path d="M256 96c-74 0-131 57-131 129 0 92 131 207 131 207s131-115 131-207c0-72-57-129-131-129z" fill="#E87AAE"/>
  <path d="M256 302l-58-55c-18-17-20-44-5-62 16-19 46-18 60 3l3 5 3-5c14-21 44-22 60-3 15 18 13 45-5 62z" fill="#171A36"/>`;

const icon = (scale) => {
  const offset = 256 * (1 - scale);
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <rect width="512" height="512" fill="#202347"/>
  <g transform="translate(${offset} ${offset}) scale(${scale})">${pin}</g></svg>`);
};

const out = new URL("../public/icons/", import.meta.url);
const write = (svg, size, name) => sharp(svg).resize(size, size).png().toFile(decodeURIComponent(new URL(name, out).pathname).replace(/^\/([A-Za-z]:)/, "$1"));

await write(icon(1.1), 192, "icon-192.png");
await write(icon(1.1), 512, "icon-512.png");
// Android crops maskable icons to a shape, so keep the art in the middle.
await write(icon(0.85), 512, "icon-maskable-512.png");
