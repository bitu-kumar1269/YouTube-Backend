import { asyncHandler } from "../utils/asyncHandler.js";

import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { User } from "../models/user.model.js";

import { uploadOnCloudinary } from "../utils/cloudinary.js";
import { userSchemaValidate } from "../schemaValidation.js/userSchemaValidation.js";
 import fs from "fs"
 
const registerUser = asyncHandler(async (req, res) => {
  //get user details from frontend
  //validate -not empty
  //check if user already exists :username
  //check for images ,check for  avatar
  //upload to cloudinary
  //create user object -create entry in db
  //remove password and refresh token  field from response
  //check for user creation
  //return response

  const { username, email, fullName, password } = req.body;
  const schemaError=userSchemaValidate(req.body);
  const avatarLocalPath = req.files?.avatar?.[0]?.path;
  const coverImageLocalPath = req.files?.coverImage?.[0]?.path;
  if (schemaError) {
    fs.unlinkSync(avatarLocalPath);
    fs.unlinkSync(coverImageLocalPath);
    throw new ApiError(400, schemaError);
  }
  const existedUser = await User.findOne({ $or: [{ username }, { email }] });
  if (existedUser) {
    fs.unlinkSync(avatarLocalPath);
    fs.unlinkSync(coverImageLocalPath);
    throw new ApiError(409, "User with email or username already exists");

  }
 
  if (!avatarLocalPath) {
    throw new ApiError(400, "Avatar file is required");
  }

  const avatar = await uploadOnCloudinary(avatarLocalPath);
  let coverImage=null;
  if(coverImageLocalPath)
    coverImage = await uploadOnCloudinary(coverImageLocalPath);
  if (!avatar) {
    throw new ApiError(400, "Avatar file is required");
  }
  const user = await User.create({
    fullName,
    avatar: avatar.url,
    coverImage: coverImage?.url || "",
    username: username.toLowerCase(),
    email,
    password,
  });
  if (!user) {
    throw new ApiError(500, "Something went wrong while registering the user");
  }
  user.password = undefined;
  user.refreshToken = undefined;

  return res
    .status(201)
    .json(new ApiResponse(200, user, "User registered successfully"));
});

export { registerUser };
