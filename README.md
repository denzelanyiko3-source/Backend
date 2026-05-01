# Week 10: Backend Basics - Node.js & Express

## Author

- **Name:** Denzel Anyiko
- **GitHub:** [@denzelanyiko3-source](https://github.com/denzelanyiko3-source)
- **Date:** April 22, 2026

## Project Description
Build your first backend server! Learn server-side JavaScript and create RESTful APIs that power web applications. Begin the CommunityHub API with full CRUD operations and middleware.

## Technologies Used

- Node.js
- Express.js
- JavaScript (CommonJS)
- JSON
- dotenv

## Features
- Node.js/Express server set up (iyf-s10-week-10-yourusername)
- CommunityHub API with posts endpoint (GET, POST, PUT, DELETE, PATCH)
- Completed Lesson 19 exercises (Node.js basics, Express routes, request/response handling)
- Completed Lesson 20 exercises (CRUD operations, middleware, error handling)
- API tested with Postman or Thunder Client
- In-memory data store with filtering, sorting, and validation
- Custom error handling with `ApiError` class
- Middleware for logging, request timestamping, and authorization



## How to Run

1. Clone this repository
2. Run `npm install` to install dependencies
3. Start the server with `node index.js`
4. The server will run on `http://localhost:3500`
5. Use Postman, Thunder Client, or your browser to test the endpoints

## Lessons Learned

- Setting up an Express server and handling incoming requests
- Creating RESTful API routes with proper HTTP methods
- Using middleware for logging, authentication, and request modification
- Implementing custom error classes and centralized error handling
- Parsing and validating request bodies and query parameters
- Handling async errors in Express using wrapper functions

## Challenges Faced

- Managing in-memory state without a database
- Ensuring middleware is applied in the correct order
- Writing robust validation logic for post creation
- Creating consistent error responses across all routes
- Handling edge cases like missing posts or invalid IDs

