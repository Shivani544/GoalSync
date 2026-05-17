# GoalSync – In-House Goal Setting & Tracking Portal

GoalSync is a comprehensive enterprise-level web application designed for organizational goal setting, tracking, and performance management. 

## Features
- **Role-Based Access Control**: Employee, Manager, and Admin roles.
- **Goal Management**: Create, edit, and track goals with weightage, target, and thrust area.
- **Approval Workflow**: Submit goals for manager review and approval.
- **Quarterly Tracking**: Track quarterly achievements against targets.
- **Analytics Dashboard**: Visual representations of performance and completion rates.

## Tech Stack
- **Frontend**: React.js, Tailwind CSS, Vite, Recharts, React Router
- **Backend**: Node.js, Express.js, MongoDB, Mongoose, JWT

## Project Structure
- `/backend`: Contains the Express.js server, Mongoose models, controllers, and REST API routes.
- `/frontend`: Contains the React.js client application with Tailwind CSS and Recharts.

## Getting Started

### Prerequisites
- Node.js (v16+)
- MongoDB (running locally or MongoDB Atlas)

### Setup Instructions

1. **Clone & Install Dependencies**
   Navigate to the backend and frontend directories and run `npm install`.

2. **Environment Variables**
   Ensure you have a `.env` file in the `backend` directory:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/goalsync
   JWT_SECRET=supersecretjwtkey123
   NODE_ENV=development
   ```

3. **Seed Dummy Data**
   Run the seed script in the backend to create initial users (Admin, Manager, Employee):
   ```bash
   cd backend
   node seed.js
   ```

4. **Run the Application**
   - **Backend**: `cd backend && npm start` (or `node server.js`)
   - **Frontend**: `cd frontend && npm run dev`

### Credentials for Testing
- **Admin**: admin@goalsync.com / 123456
- **Manager**: manager@goalsync.com / 123456
- **Employee**: employee@goalsync.com / 123456

## Deployment
- **Frontend**: Deploy `frontend/dist` to Vercel or Netlify.
- **Backend**: Deploy the `backend` folder to Render or Railway. Set environment variables.
- **Database**: Use MongoDB Atlas for production data storage.
