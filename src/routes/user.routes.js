import express from "express";
import {
  registerUser,
  loginUser,
  logoutUser,
  refreshAccessToken,
  getCurrentUser,
  updateUserAvatar,
  updateUserCoverImage,
  updateUserFullName,
  changeCurrentPassword,
} from "../controllers/user.controller.js";
import { upload } from "../middlewares/multer.middleware.js";

import { verifyJWT } from "../middlewares/auth.middleware.js";
const Router = express.Router({ mergeParams: true });

Router.route("/register").post(
  upload.fields([
    { name: "avatar", maxCount: 1 },
    { name: "coverImage", maxCount: 1 },
  ]),
  registerUser
);

Router.route("/login").post(loginUser);

//secure routes

Router.route("/logout").post(verifyJWT, logoutUser);
Router.route("/refresh-token").post(refreshAccessToken);
Router.route("/get-user").get(verifyJWT, getCurrentUser);
Router.route("/change-password").post(verifyJWT,changeCurrentPassword);
Router.route("/update-fullname").post(verifyJWT, updateUserFullName);
Router.route("/update-avatar").post(
  [verifyJWT, upload.single("avatar")],
  updateUserAvatar
);
Router.route("/update-cover-image").post(
  [verifyJWT, upload.single("coverImage")],
  updateUserCoverImage
);
export default Router;
