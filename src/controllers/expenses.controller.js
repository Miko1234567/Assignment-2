import * as expenses from "../models/expenses.model.js";

const BASE_PATH = "/api/expenses";

function sendNotFound(res) {
  res.status(404).json({ error: { status: 404, message: "Expense not found" } });
}

export async function list(req, res) {
  const data = await expenses.findAll({ category: req.query.category });
  res.status(200).json({ count: data.length, data });
}

export async function getOne(req, res) {
  const expense = await expenses.findById(req.params.id);
  if (!expense) return sendNotFound(res);
  res.status(200).json({ data: expense });
}

export async function create(req, res) {
  const expense = await expenses.create(req.body);
  res.set("Location", `${BASE_PATH}/${expense.id}`);
  res.status(201).json({ data: expense });
}

export async function replace(req, res) {
  const expense = await expenses.replace(req.params.id, req.body);
  if (!expense) return sendNotFound(res);
  res.status(200).json({ data: expense });
}

export async function update(req, res) {
  const expense = await expenses.update(req.params.id, req.body);
  if (!expense) return sendNotFound(res);
  res.status(200).json({ data: expense });
}

export async function remove(req, res) {
  const removed = await expenses.remove(req.params.id);
  if (!removed) return sendNotFound(res);
  res.status(204).end();
}
