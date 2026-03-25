import express from "express";

import {
  addComment,
  getCommentsByPostId,
  editComment,
  deleteComment,
} from "../controllers/commentsController.js";
import authorization from "../middlewares/authorization.js";

const commentsRouter = express.Router();

commentsRouter.post("/:postId", authorization, addComment);
commentsRouter.get("/:postId", getCommentsByPostId);
commentsRouter.put("/:commentId", authorization, editComment);
commentsRouter.patch("/:commentId", authorization, editComment);
commentsRouter.delete("/:commentId", authorization, deleteComment);

export default commentsRouter;
