// Run locally when public cover/profile URLs change. No hosted image service.
const sharp = require('sharp');
const fs = require('node:fs/promises');
const path = require('node:path');
const { createHash } = require('node:crypto');
const root = path.join(__dirname, '..');
const origin = process.env.IMAGE_SOURCE_ORIGIN || 'https://commityard.vercel.app';
async function json(route) {
  const res = await fetch(new URL(route, origin), { signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`Source returned ${res.status}`);
  return res.json();
}
(async () => {
  const [posts, profile] = await Promise.all([json('/api/posts'), json('/api/about')]);
  const urls = [...new Set([profile.profileImage, ...posts.flatMap(p => [p.featuredImage, p.caseStudy?.architectureImage])].filter(Boolean))];
  const manifest = {};
  await fs.mkdir(path.join(root, 'public/media'), { recursive: true });
  for (const source of urls) {
    const url = new URL(source);
    // Restrict this build utility to the site's existing public image library.
    if (url.protocol !== 'https:' || !['res.cloudinary.com', 'images.unsplash.com', 'commityard.vercel.app', 'devops-chronicle.vercel.app'].includes(url.hostname)) {
      console.warn(`Skipped unsupported image host: ${url.hostname}`); continue;
    }
    const res = await fetch(url, { signal: AbortSignal.timeout(20000), redirect: 'error' });
    if (!res.ok || !res.headers.get('content-type')?.startsWith('image/')) throw new Error('Image source unavailable');
    if (Number(res.headers.get('content-length')) > 20000000) throw new Error('Image exceeds 20 MB');
    const data = Buffer.from(await res.arrayBuffer());
    if (data.length > 20000000) throw new Error('Image exceeds 20 MB');
    const meta = await sharp(data, { limitInputPixels: 40000000 }).metadata();
    if ((meta.pages || 1) > 1) continue; // Keep animated originals unchanged.
    const id = createHash('sha256').update(source).digest('hex').slice(0, 16);
    const rotated = await sharp(data).rotate().toBuffer({ resolveWithObject: true });
    const widths = [...new Set([480, 800, 1280, 1600].map(w => Math.min(w, rotated.info.width)))];
    const variants = [];
    for (const width of widths) {
      const filename = `${id}-${width}.webp`;
      const result = await sharp(rotated.data).resize({ width, withoutEnlargement: true }).webp({ quality: 80 }).toFile(path.join(root, 'public/media', filename));
      variants.push({ src: `/media/${filename}`, width: result.width, height: result.height });
    }
    manifest[source] = variants;
    console.log(`Optimized image: ${variants.length} sizes; original ${data.length} bytes`);
  }
  await fs.writeFile(path.join(root, 'src/generated/image-manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  console.log(`Updated ${Object.keys(manifest).length} images.`);
})().catch(error => { console.error(error.message); process.exitCode = 1; });
