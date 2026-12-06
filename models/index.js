const dbConfig = require("../config/db.config.js");
const db = {};
const mongoose = require("mongoose");
db.mongoose = mongoose;
db.url = dbConfig.url;

db.super_admin = require('./super_admin.js');
db.user = require('./user.js');
db.material = require('./material.js')

module.exports = db;