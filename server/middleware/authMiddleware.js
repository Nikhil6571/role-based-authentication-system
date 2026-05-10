const jwt = require("jsonwebtoken");
const User = require("../models/User");

// 🔐 Protect routes (verify JWT)
const protect = async (req, res, next) => {
  let token;

  // Check Authorization header
  if (req.headers.authorization?.startsWith("Bearer ")) {
    token = req.headers.authorization.split(" ")[1];
  }

  // ❌ No token
  if (!token) {
    return res.status(401).json({
      message: "Not authorised — no token provided",
    });
  }

  try {
    // ✅ Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // ✅ Attach user (without password)
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({
        message: "User no longer exists",
      });
    }

    // Attach full user (includes role)
    req.user = user;

    next();
  } catch (error) {
    return res.status(401).json({
      message: "Not authorised — invalid or expired token",
    });
  }
};

// 🔐 Role-based access control (RBAC)
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    // Safety check
    if (!req.user || !req.user.role) {
      return res.status(403).json({
        message: "Access denied — no role found",
      });
    }

    // Check role
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Access denied — requires: ${roles.join(" or ")}`,
      });
    }

    next();
  };
};

module.exports = {
  protect,
  authorizeRoles,
};
