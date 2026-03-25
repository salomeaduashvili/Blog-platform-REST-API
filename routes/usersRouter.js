import express from "express";

import upload from "../middlewares/uploadFile.js";

import {
  getAllUsers,
  updateUser,
  userProfile,
  forgotPassword,
  resetPassword,
  uploadProfilePicture,
} from "../controllers/usersController.js";

import authorization from "../middlewares/authorization.js";
import isAdminAuth from "../middlewares/isAdminAuth.js";

const usersRouter = express.Router();
usersRouter
  .route("/upload-picture")
  .post(authorization, upload.single("profileImage"), uploadProfilePicture);

usersRouter.route("/").get(authorization, isAdminAuth, getAllUsers);
usersRouter.route("/me").get(authorization, userProfile);
usersRouter.route("/forgot-password").post(forgotPassword);
usersRouter.route("/reset-password").post(resetPassword);
usersRouter
  .route("/update")
  .put(authorization, upload.single("profileImage"), updateUser)
  .patch(authorization, upload.single("profileImage"), updateUser);

export default usersRouter;
