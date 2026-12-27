const INFO = {
  name: "Reim Meirbek",
  group: "SE-2537",
  variant: 9,
  resource: "expenses",
  endpoints: [
    "GET /",
    "GET /api/expenses",
    "GET /api/expenses/:id",
    "POST /api/expenses",
    "PUT /api/expenses/:id",
    "PATCH /api/expenses/:id",
    "DELETE /api/expenses/:id",
  ],
};

export function getInfo(req, res) {
  res.status(200).json({ data: INFO });
}
