// Export web sizes and icon viewports from the approved artwork; no hosted processing.
const fs = require("node:fs/promises");
const path = require("node:path");
const sharp = require("sharp");
const { Resvg } = require("@resvg/resvg-js");
const root = path.join(__dirname, "..");
(async () => {
  const source = path.join(root, "public/branding/commityard-original.png");
  const png = await sharp(source).resize({ width: 1086 }).png().toBuffer();
  const webp = await sharp(source)
    .resize({ width: 1086 })
    .webp({ quality: 92 })
    .toBuffer();
  // Viewports remove presentation padding while preserving the approved design.
  function svg(viewBox, data, format) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" role="img"><title>CommitYard</title><image width="2172" height="724" href="data:image/${format};base64,${data.toString("base64")}"/></svg>`;
  }
  const fullPng = svg("128 128 1920 448", png, "png");
  const iconPng = svg("128 128 448 448", png, "png");
  const full = svg("128 128 1920 448", webp, "webp");
  const icon = svg("128 128 448 448", webp, "webp");
  const output = path.join(root, "public/branding");
  await fs.writeFile(path.join(output, "commityard-logo.svg"), full);
  await fs.writeFile(path.join(output, "commityard-icon.svg"), icon);
  await fs.writeFile(path.join(root, "public/favicon.svg"), icon);
  async function raster(svg, width) {
    const rendered = new Resvg(svg, { fitTo: { mode: "width", value: width } })
      .render()
      .asPng();
    return sharp(rendered)
      .png({ palette: true, colors: 128, dither: 0 })
      .toBuffer();
  }
  await fs.writeFile(
    path.join(output, "commityard-logo.png"),
    await raster(fullPng, 960),
  );
  await fs.writeFile(
    path.join(output, "commityard-icon-180.png"),
    await raster(iconPng, 180),
  );
  await fs.writeFile(
    path.join(root, "public/favicon-32.png"),
    await raster(iconPng, 32),
  );
  console.log(
    `Brand assets prepared. Web logo: ${Buffer.byteLength(full)} bytes.`,
  );
})().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
