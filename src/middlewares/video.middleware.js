import { Video } from "../models/video.model.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const isVideoOwner=asyncHandler(async(req,_,next)=>{
    const userId=req.user?._id;
    const {videoId}=req.params;
    const video=Video.findById(videoId);
    if(!video){
        throw new ApiError(400,"Invalid video Id provided");
    }
    if(video.owner!==userId){
        throw new ApiError(400,"unauthorized, you have no permission");
    }
    next();
})