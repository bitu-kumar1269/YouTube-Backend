import mongoose, {isValidObjectId} from "mongoose"
import {Like} from "../models/like.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"

const  toggleVideoLike=asyncHandler(async(req,res)=>{
    const {videoId}=req.params;
    if(!videoId){
        throw new ApiError(400,"invalid video id");
    }
    const userId=req.user._id;
    const like=await Like.findOne({video:videoId,likedBy:userId});
    if(!like){
        await Like.create({
            video:videoId,
            likedBy:userId
        });
        return res.status(200).json(new ApiResponse(200,{},"video liked successfully"));
    }else{
        await like.deleteOne();
        return res.status(200).json(new ApiResponse(200,{},"video unlike successfully"));
    }
});

const toggleCommetLike=asyncHandler(async(req,res)=>{
    const {commentId}=req.body;
    if(!commentId){
        throw new ApiError(400,"invalid comment id");
    }
    const userId=req.user._id;
    const like=Like.findOne({comment:commentId,likedBy:userId});
    if(!like){
        await Like.create({
            comment:commentId,
            likedBy:userId
        });
        return res.status(200).json(new ApiResponse(200,{},"commet liked successfully"));
    }else{
        await like.deleteOne();
        return res.status(200).json(new ApiResponse(200,{},"comment unlike successfully"));
    }
})

const toggleTweetLike=asyncHandler(async(req,res)=>{
    const {tweetId}=req.params;
    if(!tweetId){
        throw new ApiError(400,"invalid comment id");
    }
    const userId=req.user._id;
    const like=await Like.findOne({tweet:tweetId,likedBy:userId});
    if(!like){
        await Like.create({
            tweet:tweetId,
            likedBy:userId
        });
        return res.status(200).json(new ApiResponse(200,{},"tweet liked successfully"));
    }else{
        await like.deleteOne();
        return res.status(200).json(new ApiResponse(200,{},"tweet unlike successfully"));
    }

})

const getLikedVideos=asyncHandler(async(req,res)=>{
    const userId=req.user._id;
    Like.find({owner:userId});
})
export {
    toggleVideoLike,
    toggleCommetLike,
    toggleTweetLike,
    getLikedVideos
}