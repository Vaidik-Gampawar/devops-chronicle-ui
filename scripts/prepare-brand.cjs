// Re-export the approved artwork through SVG transparency/ink filters.
// The original PNG stays unchanged; no hosted image processing is used.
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
  // The approved mark has bright mint/ivory ink on a near-black backing.
  // An alpha ramp removes that backing, preserving smooth edges and negative space.
  // Light ink maps ivory to charcoal and mint to forest without redrawing the mark.
  function svg(viewBox, data, format, light = false, adaptive = false) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" role="img"><title>CommitYard</title><defs><filter id="dark-ink" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 2 0 0 -0.24"/></filter><filter id="light-ink" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0.09  -0.717 0.717 0 0 0.125  -0.406 0.406 0 0 0.105  0 2 0 0 -0.24"/></filter></defs>${adaptive ? "<style>@media(prefers-color-scheme:light){.logo-art{filter:url(#light-ink)}}</style>" : ""}<image class="logo-art" width="2172" height="724" filter="url(#${light ? "light" : "dark"}-ink)" href="data:image/${format};base64,${data.toString("base64")}"/></svg>`;
  }
  const output = path.join(root, "public/branding");
  const fullView = "128 128 1920 448";
  const iconView = "128 128 448 448";
  for (const light of [false, true]) {
    const suffix = light ? "-light" : "";
    await fs.writeFile(
      path.join(output, `commityard-logo${suffix}.svg`),
      svg(fullView, webp, "webp", light),
    );
    await fs.writeFile(
      path.join(output, `commityard-icon${suffix}.svg`),
      svg(iconView, webp, "webp", light),
    );
    const rendered = new Resvg(svg(fullView, png, "png", light), {
      fitTo: { mode: "width", value: 960 },
    })
      .render()
      .asPng();
    await fs.writeFile(
      path.join(output, `commityard-logo${suffix}.png`),
      await sharp(rendered)
        .png({ palette: true, colors: 128, dither: 0 })
        .toBuffer(),
    );
  }
  await fs.writeFile(
    path.join(root, "public/favicon.svg"),
    svg(iconView, webp, "webp", false, true),
  );
  async function icon(width, light = false) {
    const rendered = new Resvg(svg(iconView, png, "png", light), {
      fitTo: { mode: "width", value: width },
    })
      .render()
      .asPng();
    return sharp(rendered)
      .png({ palette: true, colors: 128, dither: 0 })
      .toBuffer();
  }
  await fs.writeFile(
    path.join(output, "commityard-icon-180.png"),
    await icon(180),
  );
  await fs.writeFile(path.join(root, "public/favicon-32.png"), await icon(32));
  await fs.writeFile(
    path.join(root, "public/favicon-96.png"),
    await icon(96, true),
  );
  console.log("Prepared transparent dark/light logo assets and icons.");
})().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
