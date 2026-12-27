import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

const DATA_FILE = path.join(import.meta.dirname, "..", "..", "data", "expenses.json");
const FIELDS = ["description", "amount", "category", "date"];

// Every file access waits in this queue, so a read never sees a half-written file
// and two changes never overwrite each other.
let queue = Promise.resolve();

function enqueue(task) {
  const run = queue.then(task);
  queue = run.catch(() => {});
  return run;
}

async function loadFile() {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.writeFile(DATA_FILE, "[]\n", "utf8");
  }
  return JSON.parse(await fs.readFile(DATA_FILE, "utf8"));
}

async function saveFile(records) {
  await fs.writeFile(DATA_FILE, `${JSON.stringify(records, null, 2)}\n`, "utf8");
}

function modify(change) {
  return enqueue(async () => {
    const records = await loadFile();
    const result = await change(records);
    await saveFile(records);
    return result;
  });
}

// Keeps only the fields of this variant, so id, createdAt, updatedAt and unknown fields are dropped.
function pickFields(input) {
  const picked = {};
  for (const field of FIELDS) {
    if (input[field] !== undefined) picked[field] = input[field];
  }
  return picked;
}

export function findAll({ category } = {}) {
  return enqueue(async () => {
    const records = await loadFile();
    if (category === undefined) return records;
    const wanted = String(category).toLowerCase();
    return records.filter((record) => record.category.toLowerCase() === wanted);
  });
}

export function findById(id) {
  return enqueue(async () => {
    const records = await loadFile();
    return records.find((record) => record.id === id) ?? null;
  });
}

export function create(input) {
  return modify((records) => {
    const now = new Date().toISOString();
    const expense = { id: crypto.randomUUID(), ...pickFields(input), createdAt: now, updatedAt: now };
    records.push(expense);
    return expense;
  });
}

export function replace(id, input) {
  return modify((records) => {
    const index = records.findIndex((record) => record.id === id);
    if (index === -1) return null;
    records[index] = {
      id,
      ...pickFields(input),
      createdAt: records[index].createdAt,
      updatedAt: new Date().toISOString(),
    };
    return records[index];
  });
}

export function update(id, input) {
  return modify((records) => {
    const index = records.findIndex((record) => record.id === id);
    if (index === -1) return null;
    records[index] = {
      ...records[index],
      ...pickFields(input),
      updatedAt: new Date().toISOString(),
    };
    return records[index];
  });
}

export function remove(id) {
  return modify((records) => {
    const index = records.findIndex((record) => record.id === id);
    if (index === -1) return false;
    records.splice(index, 1);
    return true;
  });
}

// ---- Validation rules of the Expenses variant ----

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim() !== "";
}

function isRealDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

const rules = {
  description: (value) =>
    isNonEmptyString(value) ? null : "description must be a non-empty string",
  amount: (value) =>
    typeof value === "number" && Number.isFinite(value) && value > 0
      ? null
      : "amount must be a number greater than 0",
  category: (value) =>
    isNonEmptyString(value) ? null : "category must be a non-empty string",
  date: (value) =>
    isRealDate(value) ? null : "date must be a real date in YYYY-MM-DD format",
};

// POST and PUT: every field is required. Returns a list of problems (empty when valid).
export function validateFull(body) {
  if (!isPlainObject(body)) return ["request body must be a JSON object"];

  const errors = [];
  for (const field of FIELDS) {
    if (body[field] === undefined) {
      errors.push(`${field} is required`);
    } else {
      const problem = rules[field](body[field]);
      if (problem) errors.push(problem);
    }
  }
  return errors;
}

// PATCH: only the fields that were sent are checked.
export function validatePartial(body) {
  if (!isPlainObject(body)) return ["request body must be a JSON object"];

  const sent = FIELDS.filter((field) => body[field] !== undefined);
  if (sent.length === 0) {
    return [`at least one of these fields must be sent: ${FIELDS.join(", ")}`];
  }
  return sent.map((field) => rules[field](body[field])).filter(Boolean);
}
