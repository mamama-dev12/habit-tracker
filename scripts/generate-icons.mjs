import sharp from "sharp";

const svg = (size) => `
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${size * 0.2}" fill="#6366f1"/>
  <rect x="${size*0.2}" y="${size*0.2}" width="${size*0.12}" height="${size*0.12}" rx="${size*0.03}" fill="white"/>
  <rect x="${size*0.4}" y="${size*0.22}" width="${size*0.4}" height="${size*0.08}" rx="${size*0.03}" fill="white" opacity="0.8"/>
  <rect x="${size*0.2}" y="${size*0.42}" width="${size*0.12}" height="${size*0.12}" rx="${size*0.03}" fill="white"/>
  <rect x="${size*0.4}" y="${size*0.44}" width="${size*0.35}" height="${size*0.08}" rx="${size*0.03}" fill="white" opacity="0.8"/>
  <rect x="${size*0.2}" y="${size*0.64}" width="${size*0.12}" height="${size*0.12}" rx="${size*0.03}" fill="white"/>
  <rect x="${size*0.4}" y="${size*0.66}" width="${size*0.3}" height="${size*0.08}" rx="${size*0.03}" fill="white" opacity="0.8"/>
  <polyline points="${size*0.22},${size*0.265} ${size*0.26},${size*0.305} ${size*0.32},${size*0.225}" stroke="#6366f1" stroke-width="${size*0.04}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

for (const size of [192, 512]) {
  await sharp(Buffer.from(svg(size))).png().toFile(`public/icon-${size}.png`);
  console.log(`Generated icon-${size}.png`);
}
await sharp(Buffer.from(svg(180))).png().toFile("public/apple-touch-icon.png");
console.log("Generated apple-touch-icon.png");
