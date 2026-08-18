# EcoLens 🌱 - AI-Powered Environmental Scanner & Waste Sorting Guide

EcoLens is an intelligent, camera-driven environmental assistant that identifies waste items, packaging, and everyday objects to provide instant recycling guidelines, upcycling ideas, and eco-impact metrics.

---

## 🚀 How to Deploy on Netlify

### Option 1: Deploy with Netlify CLI / GitHub (Recommended)
1. **Push your code to GitHub / GitLab**.
2. Go to [Netlify Dashboard](https://app.netlify.com/) and click **"Add new site" -> "Import an existing project"**.
3. Select your repository. Netlify will auto-detect settings from `netlify.toml`:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
   - **Functions directory**: `netlify/functions`
4. **Add Environment Variable**:
   - Go to **Site Configuration -> Environment Variables**.
   - Add `GEMINI_API_KEY` with your Google Gemini API key from Google AI Studio.
5. Click **Deploy Site**!

### Option 2: Drag & Drop (Static Deployment)
1. On your local computer, install dependencies and build:
   ```bash
   npm install
   npm run build
   ```
2. Drag and drop the generated `dist` folder into [Netlify Drop](https://app.netlify.com/drop).
3. If using Netlify functions for AI, configure the `GEMINI_API_KEY` in Netlify environment variables.

---

## 💻 Local Development Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Set up environment variables**:
   Create a `.env` file in the root directory:
   ```env
   GEMINI_API_KEY="your_gemini_api_key_here"
   ```

3. **Start the development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

4. **Build for production**:
   ```bash
   npm run build
   npm start
   ```

---

## 🛠️ Tech Stack
- **Frontend**: React 19, TypeScript, Tailwind CSS, Framer Motion, Lucide Icons, Zustand
- **Backend & Functions**: Node.js, Express, Netlify Serverless Functions
- **AI Engine**: Google Gemini API (`gemini-3.5-flash`) via `@google/genai`
- **Database / Auth**: Firebase Firestore & Firebase Auth
