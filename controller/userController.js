const User=require('../models/user');
const BigPromise=require('../middleware/bigpromise');
const cookieToken=require('../utils/cookieToken');

exports.signup=BigPromise(async(req,res,next)=>{
    const {name,email,password}=req.body

    if(!name || !email || !password){
        return next(new Error('Name, email and password are required'))
    }

    const user=await User.create({name,email,password})

    return cookieToken(user,res)
})

exports.login=BigPromise(async(req,res,next)=>{
    const {email,password}=req.body;

    if(!email || !password){
        return next(new Error('Please provide email and password'))
    }
    const user=await User.findOne({email}).select('+password')
    if(!user){
        return next(new Error('User not found with this email and password'))
    }

    const isPasswordCorrect=await user.isValidatedPassword(password)
    if(!isPasswordCorrect){
        return next(new Error('User not found with this email and password'))
    }

    return cookieToken(user,res);
})

exports.logout = BigPromise(async (req, res, next) => {

   res.cookie('token', null, {
    expires: new Date(Date.now()),
    httpOnly: true
   })

   res.status(200).json({
    success:true,
    message:'Logout successful'
   });
});