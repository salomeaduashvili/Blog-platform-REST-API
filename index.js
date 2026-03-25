import express from "express";
import postsRouter from "./routes/postsRouter.js";
import usersRouter from "./routes/usersRouter.js";
import authRouter from "./routes/authRouter.js";
import commentsRouter from "./routes/commentsRouter.js";
import { AppError, handleError } from "./utils/errorHandler.js";
import requestInfo from "./middlewares/requestInfo.js";
import dotenv from "dotenv";
import cors from "cors";
dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

const corsOptions = {
  origin: process.env.Enable_Origin,
};

app.use(cors(corsOptions));

app.use("/uploads", express.static("uploads"));
app.use(requestInfo);

app.get("/", (req, res) => {
  res.json({ message: "Welcome to the PostgresSQL API" });
});
app.use("/api/posts", postsRouter);
app.use("/api/auth", authRouter);
app.use("/api/users", usersRouter);

app.use("/api/comments", commentsRouter);

app.use((req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

app.use(handleError);

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
