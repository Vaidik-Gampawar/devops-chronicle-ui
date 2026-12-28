const fs = require("node:fs");
const path = require("node:path");
const { renderSocialCard } = require("../backend/lib/social-card");
fs.writeFileSync(
  path.join(__dirname, "../public/social-card.png"),
  renderSocialCard(),
);
console.log("Generated the local social sharing card.");
