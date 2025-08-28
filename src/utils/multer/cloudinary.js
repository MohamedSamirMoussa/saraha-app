import { v2 as cloudinary } from "cloudinary";

export const cloudConfig = ()=>{
    cloudinary.config({
        api_key:process.env.API_KEY,
        api_secret:process.env.API_SECRET,
        cloud_name :process.env.CLOUD_NAME,
        secure:true
    })


    return cloudinary
}