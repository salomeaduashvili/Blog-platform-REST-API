import express from "express";
import upload from "../middlewares/uploadFile.js";
import authorization from "../middlewares/authorization.js";

import {
  getAllPosts,
  getPostById,
  updatePost,
  createPost,
  deletePost,
} from "../controllers/postsController.js";
const postsRouter = express.Router();

postsRouter
  .route("/")
  .get(getAllPosts)
  .post(authorization, upload.single("image"), createPost);
postsRouter
  .route("/:id")
  .get(getPostById)
  .put(authorization, updatePost)
  .patch(authorization, updatePost)
  .delete(authorization, deletePost);

export default postsRouter;
