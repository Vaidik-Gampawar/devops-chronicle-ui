process.env.PORT ||= "4173";
const app = require("../backend/server");
app.listen(process.env.PORT, () =>
  console.log(`Preview: http://localhost:${process.env.PORT}`),
);
