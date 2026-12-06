const validator = require("validator");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const Schema = mongoose.Schema;

//Keep only those fields that is necessary for the User's in your project.
//In this below model almost everything that is necessary for the User is defined.
const material = new mongoose.Schema({

    title:
    {
        type: String,
    },
    description:
    {
        type: String
    },
    file1:
    {
        type: String
    },
    file2:
    {
        type: String
    },
    file3:
    {
        type: String
    },
    file4:
    {
        type: String
    },
    file5:
    {
        type: String
    },
    status:
    {
        type: Boolean,
        default: true
    },

}, { timestamps: true });



//User model is getting excuted for the collection.
const Material = new mongoose.model("study_materials", material);
//User module is getting exported from here.
module.exports = Material;




