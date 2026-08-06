const express = require('express');
const router = express.Router();

const {signup,login,logout}=require('../controller/userController')
const {getAllTemplates}=require('../controller/templateController')
const {createResume,getResume,getResumebyId,updateBlocks,updateBlockData,deleteResume,updateTitle}=require('../controller/resumeController')

const {isLoggedIn}=require('../middleware/user')

router.route('/signup').post(signup);
router.route('/login').post(login);
router.route('/logout').get(logout);

router.route('/templates').get(isLoggedIn,getAllTemplates);

router.route('/resumes').post(isLoggedIn,createResume).get(isLoggedIn,getResume);

router.route('/resumes/:id').get(isLoggedIn,getResumebyId).delete(isLoggedIn,deleteResume).patch(isLoggedIn,updateTitle);
router.route('/resumes/:id/blocks').put(isLoggedIn,updateBlocks);
router.route('/resumes/:id/blocks/:blockId').patch(isLoggedIn,updateBlockData);


module.exports = router;