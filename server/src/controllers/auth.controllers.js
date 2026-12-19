export const checkAuth = async (req, res) => {
  if (!req.user) {
    res.status(401).json({ message: "Unaauthorised" });
  }
  res.status(200).json(req.user);
};
