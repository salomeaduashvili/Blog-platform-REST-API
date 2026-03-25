const isAdminAuth = (req, res, next) => {
  try {
    if (req.user.roleId !== 1) {
      return res.status(403).json({ message: "Forbidden action: Admins Only" });
    }
    next();
  } catch (error) {
    return res.status(500).json({ message: "Internal server error" });
  }
};

export default isAdminAuth;
