\# Tomato Live – Order Dispatch and Live Tracking Backend



Tomato Live is a backend application for managing food delivery orders, rider location updates, nearest-rider dispatch, live tracking, payment webhook verification, and customer support.



\## Tech Stack



\- Node.js

\- Express.js

\- PostgreSQL

\- JWT Authentication

\- Swagger / OpenAPI

\- Server-Sent Events (SSE)



\## Features



1\. User registration and login using JWT.

2\. Order creation with Idempotency-Key support.

3\. Order status management.

4\. Rider registration and GPS location updates.

5\. Nearest available rider assignment.

6\. Live order tracking with distance and ETA.

7\. Razorpay webhook signature verification.

8\. Duplicate webhook event protection.

9\. Authenticated order support endpoint.

10\. Swagger API documentation.



\## Project Structure



\- `backend/` – Express backend

\- `backend/src/controllers/` – API controllers

\- `backend/src/routes/` – API routes

\- `backend/src/middleware/` – Authentication middleware

\- `backend/src/config/` – Database and Swagger configuration

\- `frontend/` – React frontend



\## Setup



1\. Install Node.js and PostgreSQL.

2\. Create a PostgreSQL database named `tomato\_live`.

3\. Configure environment variables in `backend/.env`.

4\. Install dependencies:



&#x20;  `npm install`



5\. Start the backend:



&#x20;  `node .\\backend\\server.js`



The backend runs on port 5000 by default.



\## API Documentation



Open:



`http://localhost:5000/api-docs`



OpenAPI JSON:



`http://localhost:5000/api-docs.json`



\## Environment Variables



Configure these in `backend/.env`:



\- `PORT`

\- `DB\_PASSWORD`

\- `JWT\_SECRET`

\- `RAZORPAY\_WEBHOOK\_SECRET`



Never commit `.env` or secret values to GitHub.



\## Project Status



This is a development/demo implementation. Some advanced production features, including time-based rider offer acceptance, production payment settlement, and AI/LLM-powered support, require further implementation.

