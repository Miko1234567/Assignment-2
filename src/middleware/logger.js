export function logger(req, res, next) {
  const startedAt = performance.now();

  res.on("finish", () => {
    const duration = Math.round(performance.now() - startedAt);
    const timestamp = new Date().toISOString();
    const shortId = req.id.slice(0, 8);
    // originalUrl is used because req.path is shortened while a router handles the request.
    const pathname = req.originalUrl.split("?")[0];
    console.log(`[${timestamp}] ${shortId} ${req.method} ${pathname} ${res.statusCode} - ${duration}ms`);
  });

  next();
}
