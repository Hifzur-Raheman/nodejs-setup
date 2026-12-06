//router is getting imported here.
const router = require('express').Router();
//below 'upload' variable helps to upload images.
const upload = require('../../middlewares/modules/multer');
//below 'get' variable is the allow anything variable, no matter if it is single image or text.
const get = require('multer')();

//get authorization from middleware.
const authorization = require('../../middlewares/auth/jwtAuth');
const admin = require('../../controller/admin/superAdmin');
//modules from controller.
const {
    register,
    login,
    requestforgotpassword,
    getAllUsers,
    activeInactiveUser,
} = require('../../controller/admin/superAdmin');

//routes getting specified. 
router.post('/register', upload.single('profile_pic'), register);
router.post('/login', get.any(), login);
router.post('/forgetPassword', requestforgotpassword);
router.post('/changePassword',get.any(),  admin.changePassword);
router.post('/register', upload.single('profile_pic'), register);
router.post('/addMaterial', upload.fields([
    { name: 'file1', maxCount: 1 },
    { name: 'file2', maxCount: 1 },
    { name: 'file3', maxCount: 1 },
    { name: 'file4', maxCount: 1 },
    { name: 'file5', maxCount: 1 },
  ]), admin.addMaterial);
  router.post('/getMaterialDetail',get.any(), admin.getMaterialDetail);

  router.post('/updateMaterial', upload.fields([
    { name: 'file1', maxCount: 1 },
    { name: 'file2', maxCount: 1 },
    { name: 'file3', maxCount: 1 },
    { name: 'file4', maxCount: 1 },
    { name: 'file5', maxCount: 1 },
  ]), admin.updateMaterial);
  
router.post('/getAllMaterial',get.any(), admin.getAllMaterial);

router.post('/activeInactiveMaterial',get.any(), admin.activeInactiveMaterial);

router.post('/getAllUsers', authorization, getAllUsers);
router.post('/getUserDetail',get.any(), admin.getUserDetail);

router.post('/activeInactiveUser', get.any(), authorization, activeInactiveUser);
router.post('/getDashboardUsers', get.any(), authorization, admin.getDashboardUsers);

//router is getting exported and importing in index.js.
module.exports = router;

