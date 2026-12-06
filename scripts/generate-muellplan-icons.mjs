/**
 * Gera ícones PWA a partir do arte oficial MüllPlan (assets/).
 * Uso: node scripts/generate-muellplan-icons.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import sharp from "sharp";
import pngToIco from "png-to-ico";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const assetsDir = path.join(root, "assets");

const sourceFile =
  fs.existsSync(path.join(assetsDir, "muellplan-icon-source.jpg"))
    ? "muellplan-icon-source.jpg"
    : fs
        .readdirSync(assetsDir)
        .find((f) => /muellplan|M_llPlan/i.test(f) && /\.(jpg|jpeg|png)$/i.test(f));

if (!sourceFile) {
  console.error("Arte MüllPlan não encontrada em assets/");
  process.exit(1);
}

const SOURCE = path.join(assetsDir, sourceFile);
const iconsDir = path.join(root, "public", "icons");
fs.mkdirSync(iconsDir, { recursive: true });

/** Verde do fundo do ícone (theme / maskable padding). */
const MASK_BG = { r: 8, g: 72, b: 38 };

async function squarePng(size, dest) {
  await sharp(SOURCE).resize(size, size, { fit: "cover", position: "centre" }).png().toFile(dest);
}

/** Maskable: conteúdo ~80% no centro (safe zone Android). */
async function maskable512(dest) {
  const canvas = 512;
  const inner = Math.round(canvas * 0.8);
  const innerBuf = await sharp(SOURCE)
    .resize(inner, inner, { fit: "cover", position: "centre" })
    .png()
    .toBuffer();

  await sharp({
    create: {
      width: canvas,
      height: canvas,
      channels: 3,
      background: MASK_BG,
    },
  })
    .composite([{ input: innerBuf, gravity: "center" }])
    .png()
    .toFile(dest);
}

async function faviconIco(dest) {
  const sizes = [16, 32, 48];
  const buffers = await Promise.all(
    sizes.map((s) => sharp(SOURCE).resize(s, s, { fit: "cover" }).png().toBuffer())
  );
  const ico = await pngToIco(buffers);
  fs.writeFileSync(dest, ico);
}

async function main() {
  await squarePng(192, path.join(iconsDir, "icon-192.png"));
  await squarePng(512, path.join(iconsDir, "icon-512.png"));
  await maskable512(path.join(iconsDir, "icon-512-maskable.png"));
  await squarePng(180, path.join(root, "public", "apple-touch-icon.png"));
  await faviconIco(path.join(root, "public", "favicon.ico"));
  await faviconIco(path.join(root, "src", "app", "favicon.ico"));

  console.log("Ícones gerados a partir de:", sourceFile);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});