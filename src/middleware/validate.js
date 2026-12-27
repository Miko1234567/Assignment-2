// Reusable: the route passes the validation function of the model, this middleware only applies it.
export function validateBody(validator) {
  return (req, res, next) => {
    const errors = validator(req.body);
    if (errors.length > 0) {
      res.status(400).json({
        error: { status: 400, message: "Validation failed", details: errors },
      });
      return;
    }
    next();
  };
}
