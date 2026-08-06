const mongoose=require('mongoose')

const blockSchema = new mongoose.Schema({
    id:{
        type:String,
        required:true
    },
    type:{
        type:String,
        required:true,
        enum:['EDUCATION','EXPERIENCE','SKILLS','PROJECTS','ACHIEVEMENTS','SUMMARY','HEADER']
    },
    title:
    {
        type:String,
        required:true
    },
    zoneId:{
        type:String,
        required:true 
    },
    order:{
        type:Number,
        required:true
    },
    data:{
        type:mongoose.Schema.Types.Mixed, // we keep it flexible for now
        default:{}
    }
});

const resumeSchema = new mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'User',
        required:true
    },
    templateId:{
        type:String,
        required:true
    },
    templateName:{
        type:String,
        default:''
    },
    title:{
        type:String,
        default:'My Resume'
    },
    blocks:[blockSchema],
}, { timestamps: true })

module.exports= mongoose.model('Resume',resumeSchema)

