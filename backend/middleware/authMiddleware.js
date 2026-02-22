const jwt = require('jsonwebtoken');

// Middleware to verify JWT token
exports.protect = (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret_key');
    // We only care if it's an admin token
    if (decoded.role !== 'admin') {
       return res.status(403).json({ message: 'Not authorized as admin' });
    }
    
    req.admin = decoded; // Attach the payload
    next();
  } catch (error) {
    res.status(401).json({ message: 'Not authorized, token failed' });
  }
};
