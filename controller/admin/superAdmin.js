//All the required modules for the SuperAdmin.
//This is contoller holds Register + login + forgetPassword + changePassword API for Super admin.
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const db = require("../../models");
//nanoid for the uniquely specification of the objective.
const Alpha = require("nanoid");
const nanoid = Alpha.customAlphabet('123456789@#$_*&!123456789ABCDEFGHJKLMNOPQRSTUVWXYZ*&#!@_', 8);
//OTP generator module.
const otp = Alpha.customAlphabet('1234567890', 6);
// const otp = require('../../middlewares/modules/generateOTP');

//Send Mail middleware/module to send email with different subjects and messages.
const sendMail = require('../../middlewares/mails/sendMail');

//Super Admin model.
const SuperAdmin = require('../../models/super_admin');
//User model.
const User = db.user;
const Material = db.material;



//register superAdmin in our app.
exports.register = async (req, res) => {

    try {
        if (!req.body.fname || !req.body.lname || !req.body.email  || !req.body.password) {
            res.status(400).send({
                message: req.t('content_not_empty')
            });

        }
        let date_ob = new Date();
        let otp_code = otp();

        //Create a super admin.
        const superAdmin = new User({
            fname: req.body.fname,
            lname: req.body.lname,
            email: req.body.email,
            phone: req.body.phone,
            password: req.body.password,
            opt_marketing: req.body.opt_marketing,
            dob_year: req.body.dob_year,
            country_code: req.body.country_code,
            country_name: req.body.country_name,
            device_id: req.body.device_id,
            otp: otp_code,
            profile_pic: req.file.filename,
            user_type: "superadmin"
        });

        let token_data = {
            fname: req.body.fname,
            time: Date(),
        }

        await User.findOne({ email: req.body.email })
            .then(async function (data) {

                if (data) {
                    res.status(200).send({
                        response: "success",
                        message: req.t("already_registered"),
                    });

                }
                else {

                    //Here comes the hash password assignment to the 'superAdmin' object.
                    //But we are hashing in the model of the superAdmin.so no need to hash here and assignment as well.
                    await superAdmin
                        .save()
                        .then(result => {
                            if (!result) {

                                res.status(400).send({
                                    response: "failed",
                                    message: req.t('something_went_wrong')

                                });
                            }
                            const token = jwt.sign({
                                token_data
                            }, process.env.ACCESS_TOKEN_SECRET, {
                                expiresIn: '15m'
                            });

                            //Subject contains the header of the email. so whatever the header you define will be shown in email's subject.
                            const subject = "Welcome email";
                            //Message is the inner content of the email.(Text)
                            const message = `Welcome ${superAdmin.fname} to {App name}`;
                            sendMail(superAdmin.email, subject, message);


                            res.status(201).send({
                                response: "success",
                                message: req.t('register_success'),
                                token: token
                            });
                        });
                }
            });
    }
    catch (err) {
        console.log(err.message);
        res.status(400).send({
            response: "failed",
            message: req.t('something_went_wrong')

        });
    }
};


//Super admin login API.
exports.login = async (req, res) => {
    try {
        const email = req.body.email;
        const password = req.body.password;

        let token_data = {
            email: email,
            time: Date(),
        }

        const userdata = await User.findOne({
            email: email,
        });

        if (userdata) {
            bcrypt.compare(password, userdata.password, async (error, result) => {
                if (error || !result) {
                    console.log("in the error slot of bcrypt.compare")
                    // console.log(error);
                    res.status(400).send({
                        response: "failed",
                        message: req.t('invalid_credentials')
                    });
                } else {
                    console.log("In the result slot of the bcrypt.compare")
                    // console.log(typeof (result));
                    if (userdata.status == true) {
                        const token = jwt.sign({
                            token_data
                        }, process.env.ACCESS_TOKEN_SECRET, {
                            expiresIn: '12h'
                        });

                    
                        res.status(200).send({
                            response: "success",
                            result: userdata,
                            token: token
                        });
                    } else {
                        res.status(400).send({
                            response: "failed",
                            message: req.t('user_deactive')
                        });
                    }
                }
            });
        } else {
            res.status(400).send({
                response: "failed",
                message: req.t('invalid_user')

            });
        }

    } catch (e) {
        console.log(e);
        res.status(400).send({
            response: "failed",
            message: req.t('something_went_wrong')
        });
    }
}
//Forget password request API for super admin.
exports.requestforgotpassword = async (req, res) => {
    try {

        const email = req.body.email;
        if (!req.body.email) {
            res.status(400).send({
                message: req.t('content_not_empty')
            });
            return;
        }

        const userdata = await User.findOne({
            email: email
        });

        if (!userdata) {
            res.status(400).send({
                response: "failed",
                message: req.t('invlid_email')
            });
        } else {
            if (userdata.status === false) {
                res.status(400).send({
                    response: "failed",
                    message: req.t('user_deactive')
                });
            } else {
                let token_data = {
                    email: req.body.email,
                    time: Date(),
                };

                const token = jwt.sign({
                    token_data
                }, process.env.ACCESS_TOKEN_SECRET, {
                    expiresIn: '10m'
                });

                const link = 'http://localhost:5000/superAdmin/changeForgetPassoword';
                //Subject contains the header of the email. so whatever the header you define will be shown in email's subject.
                const subject = "Reset password request";
                //Message is the inner content of the email.(Text)
                const message = `Hello ${userdata.fname}, Here is your {App name} RESET PASSWORD LINK to RESET your password. Link:- ${link}`;
                sendMail(userdata.email, subject, message);

                res.status(201).send({
                    response: "success",
                    message: req.t("forgetpassword"),
                    token: token
                });
            }
        }
    } catch (err) {
        res.status(400).send({
            response: 'failed',
            message: err.message || "Some error occurred"
        });
    }

}
//Change password API for super Admin.
exports.changePassword = async (req, res) => {
    try {
        const newpassword = req.body.newpassword;
        const password = req.body.password;
        const _id = req.body.user_id;
      
        const epass = await bcrypt.hash(newpassword, 10);

        const userdata = await User.findOne({
            _id
        });
        if (userdata) {
            const isMatch = await bcrypt.compare(password, userdata.password)
            if (isMatch) {
                console.log("isMatch");

                const updatePassword = await User.findByIdAndUpdate({
                    _id
                },
                    {
                        "password": epass,
                        "updatedAt": new Date()
                    }
                    , function (err, result) {
                        if (err) {
                            res.status(400).send({
                                response: "failed",
                                message: req.t('something_went_wrong')

                            });
                        }
                        else {
                            res.status(200).send({
                                response: "success",
                                message: req.t('p_changed'),

                            });
                        }
                    });


            } else {
                console.log("isNotMatch");
                res.status(400).send({
                    response: "failed",
                    message: req.t('p_notmatch')

                });
            }

        }

        else {
            res.status(400).send({
                response: "failed",
                message: req.t('invalid_user')

            });
        }

    } catch (e) {
        console.log(e);
        res.status(400).send({
            response: "failed",
            message: req.t('invalid_user')

        });
    }
};

exports.addMaterial = async (req, res, next) => {
    try {

      var file_url_1 = "";
      var file_url_2 = "";
      var file_url_3 = "";
      var file_url_4 = "";
      var file_url_5 = "";
        if (!req.body.title) {
            res.status(400).send({
                message: req.t('content_not_empty')
            });
            return;
        }
        if (req.files['file1']) {
            file_url_1 = "materials/" + req.files['file1'][0].filename;
        }
        if (req.files['file2']) {
            file_url_2 = "materials/" + req.files['file2'][0].filename;
        }
        if (req.files['file3']) {
            file_url_3 = "materials/" + req.files['file3'][0].filename;
        }
        if (req.files['file4']) {
            file_url_4 = "materials/" + req.files['file4'][0].filename;
        }
        if (req.files['file5']) {
            file_url_5 = "materials/" + req.files['file5'][0].filename;
        }
        
        const material = new Material({
            title: req.body.title,
            description:req.body.description,
            file1: file_url_1,
            file2:file_url_2,
            file3:file_url_3,
            file4:file_url_4,
            file5:file_url_5,
        });

        const material_data = await material.save();
        if (material_data) {
            res.status(201).send({
                response: "success",
                message: req.t('add_study_material')
            });
        }
        else {
            res.status(400).send({
                response: "failed",
                message: req.t('something_went_wrong')
            });
        }

        // console.log(region);

    } catch (error) {
        console.log(error.message);
        res.status(400).send({
            response: "failed",
            message: req.t('something_went_wrong')
        });
    }
}
exports.getMaterialDetail = async (req, res, next) => {
    try {

        if (!req.body.material_id) {
            res.status(400).send({
                message: req.t('content_not_empty')
            });
            return;
        }

        const material_id = req.body.material_id;

        const material_detail = await Material.findOne({ _id: material_id });
        if (material_detail) {
            res.status(200).send({
                response: "success",
                data: material_detail
            });
        }
        else {
            res.status(400).send({
                response: "failed",
                message: req.t('detail_not_found')
            });
        }

    } catch (error) {
        console.log(error.message);
        res.status(400).send({
            response: "failed",
            message: req.t('something_went_wrong')
        });
    }
}

exports.updateMaterial = async (req, res) => {
    try {


        if (!req.body.material_id) {
            res.status(400).send({
                message: req.t('content_not_empty')
            });

        }

        const _id = req.body.material_id;

        var file_url_1 = "";
        var file_url_2 = "";
        var file_url_3 = "";
        var file_url_4 = "";
        var file_url_5 = "";

        const material_data = await Material.findById(_id);
        if(material_data)
        {
            if (req.files['file1']) {
                file_url_1 = "materials/" + req.files['file1'][0].filename;
            }
            else
            {
                file_url_1 = material_data.file1;
            }
            if (req.files['file2']) {
                file_url_2 = "materials/" + req.files['file2'][0].filename;
            }
            else
            {
                file_url_2 = material_data.file2;
            }
            if (req.files['file3']) {
                file_url_3 = "materials/" + req.files['file3'][0].filename;
            }
            else
            {
                file_url_3 = material_data.file3;
            }
            if (req.files['file4']) {
                file_url_4 = "materials/" + req.files['file4'][0].filename;
            }
            else
            {
                file_url_4 = material_data.file4;
            }
            if (req.files['file5']) {
                file_url_5 = "materials/" + req.files['file5'][0].filename;
            }
            else
            {
                file_url_5 = material_data.file5;
            }
          
                const material = {
                title: req.body.title,
                description:req.body.description,
                file1: file_url_1,
                file2:file_url_2,
                file3:file_url_3,
                file4:file_url_4,
                file5:file_url_5,
                    
                };
                await Material.findByIdAndUpdate(_id, material, { new: true }).then(data => {
    
    
                    if (!data) {
                        console.log("error");
                        res.status(400).send({
                            response: "failed",
                            message: req.t('something_went_wrong')
                        });
                    }
    
    
                    res.status(200).send({
                        response: "success",
                        message: req.t('update_study_material'),
                    });
    
                });
        }
        else
        {
            res.status(400).send({
                response: "success",
                message: req.t('m_not_found'),
            });
        }
       

      
        

    } catch (e) {
        console.log(e);
        res.status(400).send({
            message: "Some error occurred."
        });
    }
}

exports.getAllMaterial = async (req, res, next) => {
    try {

        let page = req.body.page;
        let size = req.body.size;
        let searchField = req.body.search;

        if (!page) {
            page = 1;
        }
        if (!size) {
            size = 10;
        }
        if (!searchField) {
            searchField = ""
        }
        const regex = new RegExp(searchField, "i");
        const limit = parseInt(size);
        const skip = (page - 1) * size;

        const totalcount = await Material.find({
            
            $or: [{
                title: {
                    $regex: regex,

                },
                description: {
                    $regex: regex,

                },


            }]
        }).lean().countDocuments();

        const special = await Material.find({
            status: true,
            $or: [{
                title: {
                    $regex: regex,
                },
                description: {
                    $regex: regex,

                },

            }]
        }).lean().sort({ createdAt: -1 }).limit(limit).skip(skip);

        if (special) {
            res.status(200).send({
                response: "success",
                totalcount: totalcount,
                data: special
            });
        }
        else {
            res.status(400).send({
                response: "failed",
                message: req.t('detail_not_found')
            });
        }

    } catch (error) {
        console.log(error.message);
        res.status(400).send({
            response: "failed",
            message: req.t('something_went_wrong')
        });
    }
}

exports.activeInactiveMaterial = async (req, res, next) => {
    try {

        if (!req.body.material_id) {
            res.status(400).send({
                message: req.t('content_not_empty')
            });
            return;
        }
        const material_id = req.body.material_id;

        const status = req.body.status;

        let status_message = "";
        if (status == true) {
            status_message = req.t('activate')
        }
        else {
            status_message = req.t('deactivate')
        }

        //finding user that matches the id in the body.
        const material_detail = await Material.findOne({ _id: material_id });

        if (!material_detail) {
            res.status(400).send({
                response: "failed",
                message: req.t('detail_not_found')
            });
        } else {
            //if status_key is true user will be active/unblocked by admin.
            const status_update = await Material.updateOne(
                { _id: material_id },
                { $set: { status: status } }
            );

            if (status_update.nModified == 1) {
                res.status(200).send({
                    response: "success",
                    message: status_message
                });
            }
            else {
                res.status(400).send({
                    response: "failed",
                    message: req.t('unable_to_update')
                });
            }


        }
    } catch (error) {
        console.log(error.message)
        res.status(400).send({
            response: "failed",
            message: req.t('something_went_wrong')
        });
    }
}

//Get all the users API.
exports.getAllUsers = async (req, res, next) => {
    try {

        //page limit that you want to look at. default is 1 set.
        let page = req.body.page || 1;
        //document limit that you want to get. default is 1 set.
        let limit = parseInt(req.body.limit) || 1;
        //skip is the document skip amount on the given/specific page.
        const skip = (page - 1) * limit;

        // //Have to parse to integer because 
        // limit = parseInt(limit);

        const users = await User.find().limit(limit).skip(skip);

        res.status(200).send({
            status: 'success',
            message: req.t('all_users'),
            data: users
        });

    } catch (error) {
        console.log(error);
        res.status(400).send({
            response: 'failed',
            message: req.t('something_went_wrong')
        });
    }
}
exports.getUserDetail = async (req, res, next) => {
    try {

        if (!req.body.user_id) {
            res.status(400).send({
                message: req.t('content_not_empty')
            });
            return;
        }

        const user_id = req.body.user_id;

        const user_detail = await User.findOne({ _id: user_id });
        if (user_detail) {
            res.status(200).send({
                response: "success",
                data: user_detail
            });
        }
        else {
            res.status(400).send({
                response: "failed",
                message: req.t('detail_not_found')
            });
        }

    } catch (error) {
        console.log(error.message);
        res.status(400).send({
            response: "failed",
            message: req.t('something_went_wrong')
        });
    }
}

//Active/Inactive the specific user.
exports.activeInactiveUser = async (req, res, next) => {
    try {
        //getting user id from the body.
        const user_id = req.body.user_id;
        //parsing string to the boolean.
        const status_key = req.body.status;

        let status = "";
        if (status_key == true) {
            status = req.t('unblocked_user')
        } else {
            status = req.t('user_blocked')
        }

        //finding user that matches the id in the body.
        const find_user = await User.findOne({ _id: user_id });

        if (!find_user) {
            res.status(400).send({
                response: 'failed',
                message: req.t('user_not_found')
            });
        } else {
            //if status_key is true user will be active/unblocked by admin.
            await User.updateOne(
                { _id: user_id },
                { $set: { status: status_key } }
            );
            res.status(200).send({
                response: "success",
                message: status
            });
        }
    } catch (error) {
        console.log(error.message)
        res.status(400).send({
            response: 'failed',
            message: req.t('something_went_wrong')
        });
    }
}



exports.getDashboardUsers = async (req, res, next) => {
    try {

        //page limit that you want to look at. default is 1 set.
        let page = req.body.page || 1;
        //document limit that you want to get. default is 1 set.
        let limit = parseInt(req.body.limit) || 1;
        //skip is the document skip amount on the given/specific page.
        const skip = (page - 1) * limit;

        // //Have to parse to integer because 
        // limit = parseInt(limit);

        const users = await User.find().sort({createdAt:-1}).limit(5);

        res.status(200).send({
            status: 'success',
            message: req.t('all_users'),
            data: users
        });

    } catch (error) {
        console.log(error);
        res.status(400).send({
            response: 'failed',
            message: req.t('something_went_wrong')
        });
    }
}
