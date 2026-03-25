function requestInfo(req, res, next) {
  try {
    const method = req.method;
    const url = req.originalUrl;
    const time = new Date().toISOString();
    console.log(`Request: ${method}; URL: ${url}; Time: ${time}`);
    next();
  } catch (error) {
    return res.status(500).json({ message: "Unable to process request" });
  }
}
export default requestInfo;
