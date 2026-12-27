import { Router } from "express";
import * as controller from "../controllers/expenses.controller.js";
import { methodNotAllowed } from "../middleware/methodNotAllowed.js";
import { validateBody } from "../middleware/validate.js";
import { validateFull, validatePartial } from "../models/expenses.model.js";

const router = Router();

router
  .route("/")
  .get(controller.list)
  .post(validateBody(validateFull), controller.create)
  .all(methodNotAllowed(["GET", "POST"]));

router
  .route("/:id")
  .get(controller.getOne)
  .put(validateBody(validateFull), controller.replace)
  .patch(validateBody(validatePartial), controller.update)
  .delete(controller.remove)
  .all(methodNotAllowed(["GET", "PUT", "PATCH", "DELETE"]));

export default router;
