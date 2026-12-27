// Express recognises an error handler by its four arguments, so `next` must stay in the signature.
export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    next(err);
    return;
  }

  if (err.type === "entity.parse.failed") {
    res.status(400).json({ error: { status: 400, message: "Invalid JSON in request body" } });
    return;
  }

  console.error(`[${req.id}] Unhandled error:`, err);
  res.status(500).json({
    error: { status: 500, message: "Internal server error", requestId: req.id },
  });
}
