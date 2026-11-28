const User=require('../models/user');
const BigPromise=require('../middleware/bigpromise');
const cookieToken=require('../utils/cookieToken');

exports.signup=BigPromise(async(req,res,next)=>{
    const {name,email,password}=req.body;

    if(typeof name !== 'string' || !name.trim() ||
       typeof email !== 'string' || !email.trim() ||
       typeof password !== 'string' || !password){
        return res.status(400).json({
            success: false,
            message: 'Name, email and password are required'
        });
    }

    const user=await User.create({name: name.trim(), email: email.trim(), password});

    return cookieToken(user,res);
})

exports.login=BigPromise(async(req,res,next)=>{
    const {email,password}=req.body;

    if(typeof email !== 'string' || !email.trim() || !password){
        return res.status(400).json({
            success: false,
            message: 'Please provide email and password'
        });
    }
    const user=await User.findOne({email: email.trim().toLowerCase()}).select('+password')
    if(!user){
        return res.status(401).json({
            success: false,
            message: 'User not found with this email and password'
        });
    }

    const isPasswordCorrect=await user.isValidatedPassword(password)
    if(!isPasswordCorrect){
        return res.status(401).json({
            success: false,
            message: 'User not found with this email and password'
        });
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