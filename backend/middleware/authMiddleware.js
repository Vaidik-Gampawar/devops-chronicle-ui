const jwt = require("jsonwebtoken");
exports.protect = (req, res, next) => {
  if (!process.env.JWT_SECRET)
    return res
      .status(503)
      .json({ message: "Admin authentication is not configured." });
  const match = /^Bearer ([^\s]+)$/.exec(req.headers.authorization || "");
  if (!match)
    return res
      .status(401)
      .json({ message: "Admin authentication is required." });
  try {
    const decoded = jwt.verify(match[1], process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });
    if (decoded.role !== "admin")
      return res.status(403).json({ message: "Admin access is required." });
    req.admin = decoded;
    res.set("Cache-Control", "no-store");
    next();
  } catch {
    return res
      .status(401)
      .json({ message: "Your session has expired. Please sign in again." });
  }
};
