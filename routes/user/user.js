//Router is getting imported from the express.
const router = require('express').Router();
//below 'upload' variable helps to upload images.
const upload = require('../../middlewares/modules/multer');
//below 'get' variable is the allow anything variable, no matter if it is single image or text.
const get = require('multer')();


//Authorization middleware is getting imported.
const authorization = require('../../middlewares/auth/jwtAuth');

//modules from controllers.
const {
    register,
    login,
    requestforgotpassword,
    changeforgetPassword,
    changePassword
} = require('../../controller/user/user');
const user = require('../../controller/user/user');
//routes getting declared.
router.post('/userRegistration', upload.single('profile_pic'), register);
router.post('/userLogin', get.any(), login);
router.post('/requestforgotpassword', requestforgotpassword);
router.post('/changePassword',get.any(), authorization, user.changePassword);
router.post('/getUserDetail',get.any(), user.getUserDetail);
router.post('/getAllMaterial',get.any(), user.getAllMaterial);






//this route is getting exported from here and and importing in the index for the end user specification.
module.exports = router;
