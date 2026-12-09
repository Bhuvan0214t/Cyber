# LearnMate AI — *Learn Smarter. Understand Better.*

An AI-powered learning companion web application built for college students to master difficult subjects, summarize and query study notes, practice adaptive MCQ quizzes, plan study schedules, and track academic progress.

## Key Features

- **Student Dashboard**: Personalized welcome, total subjects studied, average quiz score, study hours, interactive learning progress chart, today's study tasks, recommended topics, and quick-access launch buttons.
- **AI Tutor**: Interactive chatbot with Subject & Topic selection (plus custom topics), Beginner / Intermediate / Advanced explanation levels, real-world analogies, step-by-step explanations, follow-up conversation memory, and suggested prompts.
- **My Materials**: Upload `.pdf` or `.txt` notes, extract text automatically, generate AI summaries, important points, and key definitions, and ask Q&A questions that clearly distinguish **Grounded in Uploaded Notes** answers from **General AI Explanations** (without fabricating page numbers).
- **Smart Quiz**: Generate 5 or 10 MCQ questions for any subject/topic and difficulty level, step through one question at a time with immediate feedback and explanations, and automatically save results to the Dashboard and Progress Tracker.
- **Study Planner**: Create tasks with subjects, topics, priorities, and deadlines; mark tasks `Not Started`, `In Progress`, or `Completed`; switch between **List** and **Calendar** views; and schedule 1-click revisions for weak topics.
- **My Progress**: Quiz performance trend chart, weekly learning activity chart, strong subjects (`≥ 75%`), completed topics, topics requiring revision (`< 75%`), and personalized next-step recommendations driven by recorded quiz & task data.
- **Settings**: Student profile customization, backend AI status inspection, custom syllabus subjects/topics, JSON progress export, and demo data reset.

## Architecture & Security

- **Frontend**: React 18 + Tailwind CSS + dark navy & purple EdTech UI (`public/`), with `localStorage` persistence.
- **Backend**: Node.js + Express (`server/index.js`) or zero-dependency Windows PowerShell HTTP server (`serve.ps1`).
- **Gemini API & Demo Mode**: API keys (`GEMINI_API_KEY`) are read **only** on the server from environment variables / `.env` and are never exposed in frontend code. If no API key is configured, LearnMate AI runs cleanly in **Demo Mode** with realistic sample responses and clearly labels Demo Mode vs. Live Gemini AI responses.

## Running Locally

### Option 1: Node.js & Express (Recommended when Node.js ≥ 18 is installed)
1. Copy `.env.example` to `.env` and optionally set `GEMINI_API_KEY`.
2. Install dependencies and start the server:
   ```bash
   npm install
   npm start
   ```
3. Open `http://localhost:3000`.

### Option 2: Zero-Dependency Windows PowerShell Server
From `learnmate-ai/`:
```powershell
powershell -ExecutionPolicy Bypass -File .\serve.ps1 -Port 3000
```
Then open `http://localhost:3000`. (Also reads `.env` or `$env:GEMINI_API_KEY` automatically if set.)
