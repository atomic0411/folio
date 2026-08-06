const User=require('../models/user');
const BigPromise=require('./bigpromise');
const jwt=require('jsonwebtoken');

exports.isLoggedIn=BigPromise(async(req,res,next)=>{
    const token=req.cookies.token || req.header('Authorization')?.replace('Bearer ','');
    if(!token){
        return next(new Error('Login first to access this resource'));
    }

    const decoded = jwt.verify(token,process.env.JWT_SECRET)

    req.user=await User.findById(decoded.id);
    next();
})