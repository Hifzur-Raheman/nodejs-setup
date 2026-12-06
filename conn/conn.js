const mongoose = require('mongoose');

const db = require('../config/db.config');

//Below code for mongodb connectivity with the specified database in the url.
mongoose.connect(db.url, {
  useCreateIndex: true,
  useNewUrlParser: true,
  useUnifiedTopology: true,
  useFindAndModify: false
}).then(() => {
  console.log("Database connected");
}).catch((e) => {
  console.log(`Database hasn't connected successfully. Check URL or Your internet connection`);
});


// const Sequelize = require('sequelize')
// const sequelize = new Sequelize(
//    'node_al', // TutorialsPoint
//    'root', // root
//    '', //root
//    {
//       dialect: 'mysql',
//       host: 'localhost',
//       logging: false
//    }
// );
// module.exports = sequelize