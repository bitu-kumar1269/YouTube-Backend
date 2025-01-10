import mongoose ,{isValidObjectId} from "mongoose"
import { Comment } from "../models/comment.model.js";

import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const getVideoComments=asyncHandler(async(req,res)=>{
    let {videoId}=req.params;
    const{page=1,limit=10}=req.query;
    if(!isValidObjectId(videoId)){
        throw new ApiError(400,"invalid videoId provide");
    }
    videoId=new mongoose.Types.ObjectId(videoId);
    const allComment=await Comment.aggregate({
        $match:{video:videoId}
    },{$skip:(page-1)*limit})
})