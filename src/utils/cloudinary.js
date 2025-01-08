
import {v2 as cloudinary}  from "cloudinary";
import fs from "fs"

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

  const uploadOnCloudinary=async(localFilePath)=>{
    try {
        if(!localFilePath) return null;
        const response=await cloudinary.uploader.upload(localFilePath,{
            resource_type:'auto',
            folder:'youtubebackend',
            overwrite:true,
        });
        //file has been successfully uploaded
        return response;
    } catch (error) {
      return null;
    }finally{
      fs.unlinkSync(localFilePath) ;
    }
  }
  const updateOnCloudinary=async(localFilePath,public_id)=>{
    try {
        if(!localFilePath) return null;
        const response=await cloudinary.uploader.upload(localFilePath,{
            resource_type:'auto',
            public_id:public_id,
            overwrite:true,
        });
        //file has been successfully uploaded
        return response;
    } catch (error) {
      return null;
    }finally{
      fs.unlinkSync(localFilePath) ;
    }
  }

  export {uploadOnCloudinary,updateOnCloudinary};