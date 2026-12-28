const fs = require("node:fs");
const path = require("node:path");
const { Resvg } = require("@resvg/resvg-js");
const { escapeHtml } = require("./seo");
let font;
function renderSocialCard(
  title = "Learning in public. Building for real.",
  category = "DEVOPS CHRONICLE",
) {
  font ||= fs.readFileSync(path.join(__dirname, "../../public/fonts/syne.ttf"));
  const words = String(title).slice(0, 180).split(/\s+/);
  const lines = [];
  for (const word of words) {
    if (!lines.length || `${lines[lines.length - 1]} ${word}`.length > 28)
      lines.push(word);
    else lines[lines.length - 1] += ` ${word}`;
  }
  const text = lines
    .slice(0, 3)
    .map(
      (line, index) =>
        `<text x="86" y="${245 + index * 82}" font-family="Syne" font-weight="700" font-size="62" fill="#e7efec">${escapeHtml(line)}</text>`,
    )
    .join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#2b3b3c" opacity=".17"/></pattern></defs><rect width="1200" height="630" fill="#0b1011"/><rect width="1200" height="630" fill="url(#dots)"/><rect x="54" y="54" width="1092" height="516" fill="#2b3b3c"/><rect x="44" y="44" width="1092" height="516" fill="#11191b" stroke="#2b3b3c" stroke-width="4"/><rect x="86" y="90" width="52" height="52" fill="#67e8ad" stroke="#2b3b3c" stroke-width="3"/><text x="99" y="127" fill="#11191b" font-family="Syne" font-weight="700" font-size="34">D.</text><text x="155" y="122" fill="#67e8ad" font-family="Syne" font-weight="700" font-size="24">DEVOPS.CHRONICLE</text>${text}<rect x="86" y="474" width="430" height="39" fill="#19312a" stroke="#2b3b3c" stroke-width="2"/><text x="100" y="500" font-family="Syne" font-size="19" font-weight="700" fill="#67e8ad">${escapeHtml(String(category).toUpperCase().slice(0, 38))}</text><text x="770" y="501" font-family="Syne" font-size="20" fill="#67e8ad">BY VAIDIK GAMPAWAR</text></svg>`;
  return new Resvg(svg, {
    font: { fontBuffers: [font], loadSystemFonts: false },
  })
    .render()
    .asPng();
}
module.exports = { renderSocialCard };
