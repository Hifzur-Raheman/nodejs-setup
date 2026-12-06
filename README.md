# Node.js Project Setup

A Node.js REST API starter project built with Express and MongoDB (Mongoose). It includes user and super-admin modules, JWT authentication, password reset emails, profile and material file uploads, and English localization.

## Features

- User registration and login
- JWT-based authentication
- Password change and forgot-password email flow
- Super-admin registration and login
- User and material management
- Active/inactive user and material controls
- Dashboard data endpoints
- Profile and material image/file uploads
- English translations through i18next
- CORS and JSON/form request parsing

## Tech Stack

- Node.js
- Express
- MongoDB and Mongoose
- JSON Web Tokens
- bcryptjs
- Multer
- Nodemailer
- i18next
- dotenv

## Prerequisites

- Node.js 12 or newer
- npm
- A MongoDB database (local or MongoDB Atlas)
- An email account/app password if password-reset email is used

## Installation

1. Clone the repository and open the project directory:

   ```bash
   cd junedosani-nodejs-project-setup_e
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Configure the MongoDB connection in `config/db.config.js`.

4. Configure the environment variables in `.env`. The project currently expects:

   ```env
   PORT=7000
   APP_EMAIL=your-email@example.com
   APP_PASSWORD=your-email-app-password
   ACCESS_TOKEN_SECRET=your-jwt-secret
   ENCRYPTION_KEY=your-encryption-key
   ENCRYPTION_IV=your-encryption-iv
   ```

   Optional variables used by the project may also be set in `.env`:

   ```env
   KEY_ID=your-key-id
   KEY_SECRET=your-key-secret
   KEY_ID1=your-secondary-key-id
   KEY_SECRET1=your-secondary-key-secret
   ```

> Never commit real credentials or secrets. The existing `.env` and database configuration files contain application-specific values and should be replaced with local/private values before deployment.

## Running the Server

Start the development server with Nodemon:

```bash
npm start
```

The default server URL is:

```text
http://localhost:7000
```

You can change the port by setting `PORT` in `.env`.

## API Routes

All routes accept JSON or URL-encoded multipart data where indicated below.

### End-user routes

Base path: `/user`

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/userRegistration` | Register a user with an optional `profile_pic` upload |
| POST | `/userLogin` | Log in an existing user |
| POST | `/requestforgotpassword` | Send a forgot-password email |
| POST | `/changePassword` | Change a user's password |
| POST | `/getUserDetail` | Get user details |
| POST | `/getAllMaterial` | Get all available material |

### Super-admin routes

Base path: `/superAdmin`

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/register` | Register a super admin |
| POST | `/login` | Log in a super admin |
| POST | `/forgetPassword` | Send a forgot-password email |
| POST | `/changePassword` | Change an account password |
| POST | `/addMaterial` | Add material with up to five uploaded files |
| POST | `/getMaterialDetail` | Get material details |
| POST | `/updateMaterial` | Update material and uploaded files |
| POST | `/getAllMaterial` | Get all material |
| POST | `/activeInactiveMaterial` | Activate or deactivate material |
| POST | `/getAllUsers` | Get all users |
| POST | `/getUserDetail` | Get a user's details |
| POST | `/activeInactiveUser` | Activate or deactivate a user |
| POST | `/getDashboardUsers` | Get dashboard user data |

Protected admin routes use the JWT authorization middleware.

## File Uploads

- User profile files are stored under `uploads/userprofile`.
- Material files are submitted as `file1` through `file5`.
- Uploaded files are available over the `/uploads` static route.

Example uploaded file URL:

```text
http://localhost:7000/uploads/userprofile/<filename>
```

## Internationalization

Translation files are loaded from `locales/{{lng}}/translation.json`. English translations are available in `locales/en/translation.json`. The server falls back to English when a requested locale is unavailable.

## Project Structure

```text
.
|-- config/             Database configuration
|-- conn/               MongoDB connection setup
|-- controller/         Request handlers
|   |-- admin/
|   `-- user/
|-- locales/            i18next translation files
|-- middlewares/        Authentication, mail, encryption, and upload helpers
|-- models/             Mongoose models
|-- routes/             Express route definitions
|   |-- admin/
|   `-- user/
|-- uploads/            Uploaded files
|-- .env                Local environment variables
|-- package.json        Dependencies and npm scripts
`-- server.js           Application entry point
```

## Scripts

| Command | Description |
| --- | --- |
| `npm start` | Start `server.js` with Nodemon |
| `npm test` | Placeholder test command; no test suite is currently configured |

## License

ISC
