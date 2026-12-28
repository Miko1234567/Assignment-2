import express from "express";
import { errorHandler } from "./middleware/errorHandler.js";
import { logger } from "./middleware/logger.js";
import { notFound } from "./middleware/notFound.js";
import { requestId } from "./middleware/requestId.js";
import expensesRouter from "./routes/expenses.routes.js";
import infoRouter from "./routes/info.routes.js";

const app = express();

app.disable("x-powered-by");
app.set("etag", false);

app.use(requestId);
app.use(logger);
app.use(express.json());

app.use("/", infoRouter);
app.use("/api/expenses", expensesRouter);

app.use(notFound);
app.use(errorHandler);

export default app;
