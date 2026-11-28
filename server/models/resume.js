const mongoose=require('mongoose')
const RESUME_FONTS = require('../config/resumeFonts')

const blockSchema = new mongoose.Schema({
    id:{
        type:String,
        required:true
    },
    type:{
        type:String,
        required:true,
        enum:['EDUCATION','EXPERIENCE','SKILLS','PROJECTS','ACHIEVEMENTS','SUMMARY','HEADER','CUSTOM']
    },
    title:
    {
        type:String,
        required:true
    },
    groupId:{
        type:String
    },
    zoneId:{
        type:String,
        required:true 
    },
    order:{
        type:Number,
        required:true
    },
    alignment: {
        type: String,
        enum: ['left', 'center', 'right'],
        default: 'left'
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
    accentColor: {
        type: String,
        default: '#2563eb',
        match: [/^#[\da-fA-F]{6}$/, 'Accent color must be a six-digit hex value']
    },
    fontFamily: {
        type: String,
        enum: RESUME_FONTS,
        default: 'Inter'
    },
    blocks:[blockSchema],
}, { timestamps: true })

module.exports= mongoose.model('Resume',resumeSchema)

