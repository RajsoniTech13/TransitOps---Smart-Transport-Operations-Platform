/**
 * Middleware factory: Restrict access by role
 * Usage: router.post('/', restrict('Fleet Manager', 'Driver'), controller)
 */
function restrict(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required.' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Role '${req.user.role}' is not authorized for this action.`,
      });
    }
    next();
  };
}

module.exports = { restrict };
