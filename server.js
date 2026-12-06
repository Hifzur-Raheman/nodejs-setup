//Database configuration for the successfully execution.
require("./conn/conn");
//Below require just requires the .env file into the file. 
require("dotenv").config();
const nodemailer = require("nodemailer");
const bodyParser = require("body-parser");

const express = require("express");
const app = express();

//Router of the end user.
const user_router = require('./routes/user/user');
const superAdmin_router = require('./routes/admin/superAdmin');

//Following 3 modules are multilingual modules.
const i18next = require('i18next')
const Backend = require('i18next-fs-backend')
const middleware = require('i18next-http-middleware')

//Below code is multilingual middleware setup.
i18next.use(Backend).use(middleware.LanguageDetector)
  .init({
    fallbackLng: 'en',
    backend: {
      loadPath: './locales/{{lng}}/translation.json'
    }
  });

// const swaggerOptions = {
//   swaggerDefinition: {
//     info: {
//       version: "1.0.0",
//       title: "Juned API",
//       description: "Juned API Information",

//       contact: {
//         name: "Juned Dosani"
//       },
//       servers: ["http://localhost:3000"]
//     }
//   },
//   //['.routes/*.js']
//   apis: ['./routes/*']
// };

// db.sequelize.sync();


// sequelize.sync().then(() => {
//   console.log("Drop and re-sync db.");
//   console.log("Database Connected...");
// });
// db.sequelize.sync({ force: true }).then(() => {
//   console.log("Drop and re-sync db.");
// });

// const swaggerDocs = swaggerJsDoc(swaggerOptions);
// app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocs));

const cors = require("cors");

//Port is getting defined here.
const port = process.env.PORT || 5000;

//cors specification.
let corsOptions = {
  origin: 'http://localhost:3000'
}



app.use(cors(corsOptions));

//below upload file is a base where we upload all our static images, files, and document.
//we can use 'public' instead of using 'uploads'.(Not necessary to use uploads or public just naming convention)
app.use('/uploads', express.static('uploads'));
//below middlewares are body parsers.
app.use(express.json());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
//below middleware is for the multilingual module.
app.use(middleware.handle(i18next));

//Base routes for the end users.
app.use('/user', user_router);
app.use('/superAdmin', superAdmin_router);


app.listen(port, () => {
  console.log(`Server is running on port ${port}.`);
});

