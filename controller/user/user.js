//This contoller has Register(Create Profile) user API + 
//Login API(with social login as well) + 
//Forget Password API + 
//change Forget Password API. 

const calc = require('mybasiccalc');
const db = require("../../models");
//All the require modules.
//jsonwebtoken generator and verification through this below jwt module.
const jwt = require('jsonwebtoken');
//Nodemailer is used to send email.
const nodemailer = require('nodemailer');
//below module is used to encrypt and compare the text(password).
const bcrypt = require('bcryptjs');

//Email validator.
const { isEmail } = require('validator');
//nanoid for the uniquely specification of the objective.
const Alpha = require("nanoid");
const nanoid = Alpha.customAlphabet('123456789@#$_*&!123456789ABCDEFGHJKLMNOPQRSTUVWXYZ*&#!@_', 8);
//OTP generator module.
const otp = Alpha.customAlphabet('1234567890', 6);
// const otp = require('../../middlewares/modules/generateOTP');
//Send Mail middleware/module to send email with different subjects and messages.
const sendMail = require('../../middlewares/mails/sendMail');
//Encryption module.This module encrypt random string into encrypted format with the special keys defined in the .env file.
const encrypt = require('../../middlewares/modules/encryption');
//Decryption module. This module decrypt encrypted string in the original format.
const decrypt = require('../../middlewares/modules/decryption');

//User model.
const User = require('../../models/user');
const Material = db.material;


//User Registration API. (Creation of profile is not included)
exports.register = async (req, res) => {

    try {
        if (!req.body.fname || !req.body.lname || !req.body.email  || !req.body.password) {
            res.status(400).send({
                message: req.t('content_not_empty')
            });
            return;
        }
        let date_ob = new Date();


        //Create a super admin.
        const superAdmin = new User({
            fname: req.body.fname,
            lname: req.body.lname,
            email: req.body.email,
            phone: req.body.phone,
            password: req.body.password,           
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
                                expiresIn: '8h'
                            });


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




//Login API. (Social login included)
exports.login = async (req, res) => {
    try {
        const email = req.body.email;
        const password = req.body.password;

        let token_data = {
            email: email,
            time: Date(),
        }

        const userdata = await User.findOne({
            email: email,status:true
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

//Forget password request API for user.
exports.requestforgotpassword = async (req, res) => {
    try {

        const email = req.body.email;
        if (!email) {
            res.status(400).send({
                message: req.t('email_cannot_be_empty')
            });
            return;
        } else {
            const userdata = await User.findOne({
                email: email
            });
            //console.log(userdata)
            if (!userdata) {
                res.status(400).send({
                    response: "failed",
                    message: req.t('invlid_email')
                });
            } else {
                if (userdata.status === false) {
                    res.status(400).send({
                        status: 0,
                        messsage: req.t('user_deactive')
                    })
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


                    //You can change below link as per your requirement.
                    link = 'http://localhost:5000/user/changePassword';

                    //email subject that you want to show the user to.
                    subject = "Reset password request";
                    //message is a main part of the email. the main body.
                    message = `Hello ${userdata.name}, Here is your {App name} RESET PASSWORD LINK to RESET your password. Link:- ${link}`
                    //sending email to the user.
                    sendMail(userdata.email, subject, message);

                    res.status(201).send({
                        response: "success",
                        message: req.t("forgetpassword"),
                        token: token
                    });
                }
            }
        }
    } catch (err) {
        res.status(400).send({
            message: err.message || "Some error occurred"
        });
    }
}


//Chage forget password API for User.
exports.changeforgetPassword = async (req, res) => {
    try {

        if (!req.body.email || !req.body.token || !req.body.newpassword) {
            res.status(400).send({
                message: req.t('content_not_empty')
            });
            return;
        }
        const token = req.body.token;
        const email = req.body.email;
        const newpassword = req.body.newpassword;
        //password is getting hashed here.
        const epass = await bcrypt.hash(newpassword, 10);
        //finding specific user.(the user changing the password.)
        const userdata = await User.findOne({
            email: email
        });

        //Here token is getting passed in the body.
        //we can handle token with the authorization header which is the proper way to handle the token.
        if (token) {
            jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, async (err, authData) => {
                if (err) {
                    return res.status(400).send({
                        message: req.t("expirelink"),
                    })
                }

                const verify = await User.findByIdAndUpdate({
                    _id: userdata._id
                }, {
                    $set: {
                        password: epass,
                        updatedAt: new Date()
                    }
                }, function (err, result) {

                    if (err) {
                        res.send(err)
                    } else {
                        res.status(201).send({
                            response: "success",
                            message: req.t("reset_password_successful"),
                        });
                    }
                });

                if (!verify) {
                    console.log("error");
                    return res.status(400).send({
                        message: "Something wrong while updating the user details."
                    });
                }
            });
        } else {
            res.status(400).send({
                message: req.t("something_went_wrong"),
            });
        }
    } catch (e) {
        console.log(e);
        res.status(400).send({
            status: 'failed',
            message: req.t("something_went_wrong"),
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
            status: true,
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