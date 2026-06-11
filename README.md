# MediTrack AI

MediTrack AI is a full-stack MERN health-tech portfolio app for uploading blood test or medical report PDFs, extracting report text, analyzing values with Gemini, highlighting abnormal markers, and tracking biomarker trends over time.

> Disclaimer: This tool is for educational understanding only and does not replace a doctor.

## Features

- Register/login with JWT authentication and bcrypt password hashing
- Protected dashboard, upload, report detail, and trends pages
- PDF-only medical report uploads with file-size validation
- Text extraction with `pdf-parse` and best-effort OCR fallback using `tesseract.js`
- Gemini structured JSON analysis for biomarkers, summaries, warnings, and doctor recommendation flags
- Abnormal marker detection with clean status badges
- Recharts trend charts for Hemoglobin, WBC, Platelets, Cholesterol, Glucose, Vitamin D, and TSH
- User-scoped report access, report deletion, loading states, empty states, and toast notifications
- Deployment-ready environment variables and CORS configuration

## Tech Stack

Frontend: React, Vite, Tailwind CSS, React Router, Axios, React Toastify, Recharts, Lucide React

Backend: Node.js, Express, MongoDB, Mongoose, JWT, Multer, pdf-parse, Tesseract.js, Gemini API

## Project Structure

```text
client/
server/
```

## Local Setup

1. Install dependencies:

```bash
cd server && npm install
cd ../client && npm install
```

2. Create environment files:

```bash
cp .env.example server/.env
cp client/.env.example client/.env
```

3. Update `server/.env`:

```env
MONGO_URI=mongodb://127.0.0.1:27017/meditrack-ai
JWT_SECRET=replace-with-a-long-random-secret
GEMINI_API_KEY=your-gemini-api-key
PORT=5001
CLIENT_URL=http://localhost:5173,http://127.0.0.1:5173
```

4. Update `client/.env`:

```env
VITE_API_BASE_URL=http://localhost:5001/api
```

5. Start MongoDB, backend, and frontend:

```bash
mongod --dbpath /tmp/meditrack-mongo
cd server && npm run dev
cd client && npm run dev
```

## API Routes

Auth:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

Reports:

- `POST /api/reports/upload`
- `GET /api/reports`
- `GET /api/reports/:id`
- `DELETE /api/reports/:id`
- `GET /api/reports/trends`

## Deployment

### Backend on Render

1. Create a new Web Service from the GitHub repository.
2. Set root directory to `server`.
3. Build command: `npm install`
4. Start command: `npm start`
5. Add environment variables:
   - `MONGO_URI`
   - `JWT_SECRET`
   - `GEMINI_API_KEY`
   - `PORT`
   - `CLIENT_URL` set to the deployed Vercel URL

### Frontend on Vercel

1. Import the GitHub repository into Vercel.
2. Set root directory to `client`.
3. Build command: `npm run build`
4. Output directory: `dist`
5. Add environment variable:
   - `VITE_API_BASE_URL=https://your-render-service.onrender.com/api`

## Notes

- Never commit `.env` files or API keys.
- Gemini can be unavailable during local development. In that case, the backend returns a deterministic fallback analysis from common biomarker patterns so the rest of the app can still be tested.
- OCR fallback is best effort and depends on whether Tesseract can read the uploaded document buffer.
- MediTrack AI is educational software, not a medical device or diagnosis tool.
