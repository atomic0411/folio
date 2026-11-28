const template=require('../models/templates');
const BigPromise=require('../middleware/bigpromise');

exports.getAllTemplates=BigPromise(async(req,res,next)=>{
    const templates=await template.find();
    return res.status(200).json({
        success:true,
        templates
    })
});