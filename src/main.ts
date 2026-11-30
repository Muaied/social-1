import express from "express";
import { authenticationController, userController } from "./modules";
import { globalErrorHandling } from "./middleware";
import { PORT } from "./config";
import { bootstrapDB } from "./DB/connection.db";

const app: express.Application = express();
app.use(express.json());

bootstrapDB(app, PORT);

app.all("/", (req: express.Request, res: express.Response, next: express.NextFunction): express.Response => {
  return res.status(200).json({ message: "WELCOME" });
});
app.use("/auth", authenticationController);
app.use("/user", userController);
app.use((req: express.Request, res: express.Response) => res.status(404).json({ message: "Not found", status: 404 }));
app.use(globalErrorHandling);
