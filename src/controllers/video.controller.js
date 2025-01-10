import mongoose, { isValidObjectId } from "mongoose";
import { Video } from "../models/video.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { uploadOnCloudinary, updateOnCloudinary, deleteOnCloudinary } from "../utils/cloudinary.js";
import fs from "fs";
import { ApiResponse } from "../utils/ApiResponse.js";
import {Playlist} from "../models/playlist.model.js";

const getAllVideos=asyncHandler(async(req,res)=>{

});

const publishAVideo = asyncHandler(async (req, res) => {
  const { title, description } = req.body;
  const userId = req.user?._id;
  const { playlistId } = req.query;
  const localThumbnailPath = req.files.thumbnail?.[0]?.path;
  const localVideoPath = req.files.videoFile?.[0]?.path;
  if (!title || !description || !localThumbnailPath || !localVideoPath) {
    localThumbnailPath && fs.unlinkSync(localThumbnailPath);
    localVideoPath && fs.unlinkSync(localVideoPath);
    throw new ApiError(400, "All fields are required!");
  }
  try {
    const videoFile = await uploadOnCloudinary(localVideoPath);
    const thumbnail = await uploadOnCloudinary(localThumbnailPath);
    if (!videoFile) {
      throw new ApiError(400, "Error occure while uploading vidoe");
    }
    if (!thumbnail) {
      throw new ApiError(400, "Error occure while uploading thumbnail");
    }
    console.log(videoFile);
    const videoRespone = await Video.create({
      title: title,
      description: description,
      owner: userId,
      videoFile: {
        url: videoFile.url,
        public_id: videoFile.public_id,
      },
      thumbnail: {
        url: thumbnail.url,
        public_id: thumbnail.public_id,
      },
      duration: videoFile.duration,
    });
    if(playlistId){
        const playlist=Playlist.findById(playlistId).select("+owner");
        if(playlist.owner===req.user?._id){
            await Playlist.findByIdAndUpdate(playlistId,{
                $push:{
                    videos:videoRespone
                }
            })
        }
    }
    return res
      .status(201)
      .json(new ApiResponse(201, videoRespone, "Video upload successfully"));
  } catch (error) {
    throw new ApiError(400, "Some error occure while uploading video");
  }
});

const getVideoById=asyncHandler(async(req,res)=>{
    let {videoId} =req.params;
    if(!isValidObjectId(videoId)){
        throw new ApiError(400,"invalid videoId");
    }
    videoId=new mongoose.Types.ObjectId(videoId);
    const video=await Video.aggregate([
        {$match:{
            _id:videoId
        }},{
            $lookup:{
                form:"users",
                localField:"owner",
                foreignField:"_id",
                as:"owner",
                pipeline:[
                    {$lookup:{
                        from:"subscriptions",
                        localField:"_id",
                        foreignField:"channel",
                        as:"subscribers"
                    }},{$lookup:{
                        from:"subscriptions",
                        localField:"_id",
                        foreignField:"subscriber",
                        as:"subscribedTo"
                    }}
                ]
            }
        },{$addFields:{
            subscribersCount:{$size:"$subscribers"},
            subscribedToCount:{$size:"$subscribedTo"}
        }}
    ]);
});

const updateVideo=asyncHandler(async(req,res)=>{
    const {title,description}=req.body;
    const localThumbnailPath=req.file?.path;
    const videoId=req.params;
    if(!isValidObjectId(videoId)){
        localThumbnailPath && fs.unlinkSync(localThumbnailPath);
        throw new ApiError("inValid video id");
    }
    
    if(!title && !description && !localThumbnailPath){
        throw new ApiError(400,"No any field find to update");
    }
    let video=Video.findById(videoId);
    if(!video){
        localThumbnailPath && fs.unlinkSync(localThumbnailPath);
        throw new ApiError(400,"invalid video id");
    }
    const thumbnail=await updateOnCloudinary(localThumbnailPath,video?.thumbnail.public_id);
    if(title){
        video.title=title;
    }
    if(description){
        video.description=description
    }
    if(thumbnail){
        video.thumbnail.url=thumbnail.url;
        video.thumbnail.public_id=thumbnail.public_id;
    }
    video=await video.save({new:true});
    return res.status(200).json(new ApiResponse(200,video,"update data successfully"));
});

const togglePublishStatus=asyncHandler(async(req,res)=>{
    const {videoId}=req.params;
    let video=await Video.findById(videoId);
    video.isPublished=!video.isPublished;
    await video.save({ validateBeforeSave: false });
    return res.status(200).json(new ApiResponse(200,video,"published status updated successfully"));
})

const deleteVideo=asyncHandler(async(req,res)=>{
    const {videoId}=req.params;
    const video = await Video.findByIdAndDelete(videoId);
    if(!video){
        throw new ApiError(400,"Error occure while deleting the video");
    }
    await deleteOnCloudinary(video?.videoFile.public_id);
    await deleteOnCloudinary(video?.thumbnail.public_id);
    return res.status(200).json(new ApiResponse(200,{},"video deleted successfully"));

})
export {
    publishAVideo,
    getVideoById,
    updateVideo,
    togglePublishStatus,
    deleteVideo,
    getAllVideos
}