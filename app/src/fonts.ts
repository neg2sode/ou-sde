// The page's fonts (fonts.css, served with the site), loaded before the first screen shows, so no line of
// text appears in a fallback font and then jumps. The sample includes the maths signs, which sit in
// separate files. A slow connection holds the page for at most LIMIT ms.
const LIMIT = 2500;
const SAMPLE = 'Aa0é πΣ∂√½²−→≤·×…ₜ';
const FACES = ['400 16px Inter', '500 16px Inter', '600 16px Inter', '700 30px "Space Grotesk"', '400 16px "JetBrains Mono"', '600 16px "JetBrains Mono"'];
export const fontsReady: Promise<unknown> = Promise.race([
  Promise.all(FACES.map(f => document.fonts.load(f, SAMPLE).catch(() => []))),
  new Promise(res => setTimeout(res, LIMIT)),
]);
