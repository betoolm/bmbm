# Hardware Builder Pro

AI-powered electronics prototyping assistant.

## Project Structure

```
hardware-builder-pro/
├── backend/
│   ├── server.js      # Express API server
│   ├── package.json   # Backend dependencies
│   └── .env           # Environment variables (MongoDB, DO Spaces)
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.js     # Main React application
│   │   └── index.js   # Entry point
│   ├── package.json   # Frontend dependencies
│   └── .env           # API keys (OpenRouter, Gemini)
└── README.md          # This file
```

---

## STEP-BY-STEP SETUP

### Step 1: Download the Project

Download all files and extract them. You should have a folder called `hardware-builder-pro` with `backend` and `frontend` subfolders.

### Step 2: Setup Backend

Open a terminal and run:

```bash
cd hardware-builder-pro/backend
npm install
npm start
```

You should see:
```
╔════════════════════════════════════════════════╗
║  Hardware Builder Pro - Backend Server         ║
║  Running on: http://localhost:3001             ║
╚════════════════════════════════════════════════╝
✅ MongoDB connected
```

**Keep this terminal open!**

### Step 3: Setup Frontend

Open a NEW terminal and run:

```bash
cd hardware-builder-pro/frontend
npm install
npm start
```

This will open http://localhost:3000 in your browser.

---

## What Each Part Does

### Backend (Port 3001)
- Saves your projects to MongoDB Atlas
- Stores your parts inventory
- Handles image uploads to DigitalOcean Spaces (if configured)

### Frontend (Port 3000)
- The main application you interact with
- Calls OpenRouter API for AI build planning
- Calls Gemini API for component image recognition
- Falls back to localStorage if backend is offline

---

## API Keys (Already Configured)

The following are pre-configured in the `.env` files:

**OpenRouter** (for AI planning):
```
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
```

**Gemini** (for image recognition):
```
AIzaSyD8j6OwH2sj33Hp9Tcrji4fJV2ssuOKEuM
```

**MongoDB** (for data storage):
```
mongodb+srv://mohsenb_db_user:41pAjvZqq3nfYBQb@cluster0.eqarbok.mongodb.net/hardware-builder
```

---

## Optional: DigitalOcean Spaces (Image Storage)

If you want to enable cloud image storage:

1. Go to https://cloud.digitalocean.com/spaces
2. Create a Space named `hardware-builder-uploads` in region `nyc3`
3. Go to API > Spaces Keys and generate a new key
4. Edit `backend/.env` and add your secret key:
   ```
   DO_SPACES_SECRET=your_secret_key_here
   ```
5. Restart the backend

---

## Troubleshooting

### "cd backend doesn't exist"
Make sure you extracted the zip file properly. The structure should be:
```
hardware-builder-pro/
├── backend/
└── frontend/
```

### Backend shows "MongoDB connection error"
- Check your internet connection
- The MongoDB connection string is pre-configured and should work

### Frontend shows "Local Mode" instead of "Cloud Sync"
- Make sure the backend is running on port 3001
- Check if another app is using that port

### "npm: command not found"
You need to install Node.js first:
- Download from https://nodejs.org (LTS version)
- Restart your terminal after installing

### API features not working
- Check browser console (F12) for errors
- Make sure the `.env` file exists in the frontend folder

---

## Features

- ✅ 70+ electronic parts library
- ✅ AI-powered build planning (Claude 3.5 via OpenRouter)
- ✅ Image recognition for components (Gemini Vision)
- ✅ Interactive 3D assembly viewer
- ✅ Dual mode: Parts→Build or Idea→Shopping
- ✅ AI chat assistant
- ✅ MongoDB cloud persistence
- ✅ Downloadable Arduino code
- ✅ Test checklists with progress tracking

---

## License

MIT
