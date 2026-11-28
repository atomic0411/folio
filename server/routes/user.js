const express = require('express');
const router = express.Router();

const {signup,login,logout}=require('../controller/userController')
const {getAllTemplates}=require('../controller/templateController')
const {createResume,getResume,getResumebyId,updateBlocks,updateBlockData,deleteResume,updateResumeSettings}=require('../controller/resumeController')
const {formatResumeText}=require('../controller/aiController')
const rateLimit = require('express-rate-limit')

const {isLoggedIn}=require('../middleware/user')

const aiFormatLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many AI formatting requests. Please try again later.'
    }
});

router.route('/signup').post(signup);
router.route('/login').post(login);
router.route('/logout').get(logout);
router.route('/ai/format').post(isLoggedIn, aiFormatLimiter, formatResumeText);

router.route('/templates').get(isLoggedIn,getAllTemplates);

router.route('/resumes').post(isLoggedIn,createResume).get(isLoggedIn,getResume);

router.route('/resumes/:id').get(isLoggedIn,getResumebyId).delete(isLoggedIn,deleteResume).patch(isLoggedIn,updateResumeSettings);
router.route('/resumes/:id/blocks').put(isLoggedIn,updateBlocks);
router.route('/resumes/:id/blocks/:blockId').patch(isLoggedIn,updateBlockData);


module.exports = router;