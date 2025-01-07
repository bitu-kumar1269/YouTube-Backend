import mongoose,{Schema} from "mongoose"
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";
const videoSchema=new Schema({
    videoFile:{
        type:String,
        required:[true,"videoFile are required!"],
    },
    thumnail:{
        type:String,
        required:[true,"thumnail is required!"]
    },
    title:{
        type:String,
        required:[true,"title is required!"],
        trim:true
    },
    description:{
        type:String,
        required:[true,"description is required!"],
        trim:true
    },
    duration:{
        type:Number,
        required:[true,"duration is required"],
    },
    views:{
        type:Number,
        default:0
    },
    isPublished:{
        type:Boolean,
        default:true
    },
    owner:{
        type:Schema.Types.ObjectId,
        ref:"User"
    }
},{timestamps:true});
videoSchema.plugin(mongooseAggregatePaginate)

const Video=mongoose.model("Video",videoSchema);

export default Video;