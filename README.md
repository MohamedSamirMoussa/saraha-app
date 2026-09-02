# Saraha API

A REST API for an anonymous messaging platform. The project was built to practice production-oriented Node.js concepts including authentication, validation, database abstraction, email verification, media uploads, and account lifecycle management.

## Features

- User registration and sign-in
- Email confirmation and OTP resend
- Forgot-password and password update flows
- JWT access and refresh tokens
- Google social login
- Anonymous message creation
- Message listing, editing, and deletion
- User profile and cover image uploads
- Soft delete, restore, and permanent account deletion
- Centralized validation, success responses, and error handling

## Tech Stack

- Node.js
- Express 5
- MongoDB and Mongoose
- JSON Web Tokens
- Joi
- bcrypt
- Cloudinary and Multer
- Nodemailer
- Google Auth Library

## API Groups

| Base path | Responsibility |
| --- | --- |
| /auth | Registration, login, email confirmation, password recovery, tokens, and logout |
| /users | Profiles, account updates, image uploads, deletion, and restoration |
| /messages | Anonymous message creation and message management |

## Getting Started

### Prerequisites

- Node.js 18 or later
- MongoDB
- Cloudinary account for uploads
- SMTP credentials for email flows

### Installation

~~~bash
git clone https://github.com/MohamedSamirMoussa/saraha-app.git
cd saraha-app
npm install
~~~

Create a .env file in the project root:

~~~env
URI=
ACCESS_TOKEN=
REFRESH_TOKEN=
CLIENT_ID=
SECRET_KEY=
SALT=
CLOUD_NAME=
API_KEY=
API_SECRET=
APP_NAME=
HOST=
OTP_PORT=
USER=
PASS=
~~~

Start the development server:

~~~bash
npm run start:dev
~~~

The current application listens on port 3000.

## Security

Never commit real environment values. Use separate credentials for development and production, restrict upload types, and rotate any credential that has previously been exposed.

## Author

[Mohamed Samir Moussa](https://github.com/MohamedSamirMoussa)
