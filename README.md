# AI-Powered BRD & Agile Generation System (SDLC Manager)

## 📌 1. Project Overview & Objective

This project is a complete, full-stack web application designed to automate the initial phases of the Software Development Life Cycle (SDLC). It allows Business Analysts, Product Managers, and technical staff to take raw, unstructured project information (meeting notes, transcribed audio, client requirements) and instantly transform it into structured, enterprise-grade documents using Multi-Agent AI architecture.

**The system executes in two primary phases:**
1. **Phase 1 (BRD Generation):** Ingest raw project requirements, parse any attached files/links, and construct a highly structured **Business Requirement Document (BRD)** using Google's Gemini AI.
2. **Phase 2 (Agile Breakdown):** Take the generated, finalized BRD and pipe it into Azure's OpenAI models to generate an **Agile User Story Breakdown**, complete with Epics, User Stories, Developmental Tasks, and Testing Scenarios.

---

## 🛠️ 2. Technology Stack

This is a monolithic repository separated into distinct `/backend` and root-level `src` (frontend) folders.

### Frontend
- **Core Framework:** React 19 + TypeScript, built with Vite.
- **Routing:** React Router DOM (v7).
- **Styling:** Tailwind CSS + UI primitives (Lucide React for icons, Radix UI).
- **Data Rendering:** `react-markdown` is used extensively since all AI outputs (BRDs and User Stories) generate pure, structured Markdown.

### Backend
- **Core Framework:** Node.js + Express.js + TypeScript.
- **Database:** MongoDB via `mongoose` (Currently configured to run on `mongodb-memory-server` for frictionless, localized development without external database connections).
- **Authentication:** Scaffolding exists for JWT and bcrypt, though middleware (`authMiddleware.ts`) is currently configured to bypass auth for development ease.
- **File Handling:** `multer` for processing user-uploaded `.txt` files associated with project requirements.

### AI Engine Providers
1. **Google Gemini (`@google/generative-ai`):** Used primarily in `brdController.ts` to analyze heavy, diverse contexts and construct the main BRD.
2. **Azure OpenAI SDK (`openai` package):** Used in `userStoryController.ts` (configured to point to an Azure deployment endpoint, currently utilizing `gpt-4.1-mini` logic) to break down BRDs into detailed Agile deliverables.

---

## 🏗️ 3. Core Architecture & Workflows

### A. Requirement Ingestion (`RequirementInput.tsx` -> `requirementController.ts`)
Users create a **Project** (tracking project name, client, owner, geography).
Once created, users "feed" the system continuous requirements. A Requirement can be:
- Direct raw text / meeting notes.
- External URLs / Resource links.
- Uploaded `.txt` files.
**Backend Logic:** When a file is uploaded, `multer` saves it, and the backend reads the raw text, ensuring the contents of the text file are added to the comprehensive knowledge-base for the project.

### B. The BRD Generation Engine (`BRDOutput.tsx` -> `brdController.ts`)
1. **Context Aggregation:** The backend fetches the Project Profile and all historic Requirements linked to the project ID.
2. **String Compilation:** It merges this data into a giant `contextString`. If a `.txt` file was uploaded, the actual content of that file is concatenated into the string.
3. **Execution:** It enforces a strictly formatted System Prompt on the Gemini API. The AI acts as a Senior Business Analyst.
4. **Enforced Output:** Gemini is instructed to return a specific Markdown structure (Project Overview, Business Objectives, Functional & Non-Functional Requirements, Assumptions, etc.) restricted *only* to the provided context.
5. **Persistence:** The returned Markdown is stored in the DB under a generated version number, and the frontend consumes and renders it.

### C. The Agile User Story Engine (`UserStoriesOutput.tsx` -> `userStoryController.ts`)
1. **Transition:** Once a BRD is deemed acceptable, the user can trigger User Story generation.
2. **Prompting the BRD:** The entire plain-text markdown of the generated BRD is sent to the backend.
3. **Execution:** The backend prompts **Azure OpenAI** with the identity of an Agile Expert.
4. **Enforced Output:** The Azure model breaks the BRD down. It is strictly instructed to output Markdown containing Epics, correctly formatted User Stories (As a... I want to... So that...), Acceptance Criteria, Task Breakdowns (Frontend/Backend/DB Tasks), and Testing Scenarios.
5. **Persistence:** Saved into a `UserStory` collection and rendered in a tabbed user interface.

---

## 📂 4. Repository & File Structure

Here is how the project is organized. If you are an AI reading this, focus your attention on these core locations:

```text
root/
├── package.json               # Frontend dependencies (React, Tailwind, Markdown)
├── vite.config.ts             # Vite configuration
├── src/                       # FRONTEND APPLICATION CODE
│   ├── App.tsx                # Main Router (Dashboard, Projects, Requirements, Outputs)
│   ├── components/            # UI Components (Modals, Navbars)
│   └── pages/                 # Full Page Views
│       ├── Dashboard.tsx      # Main project overview
│       ├── CreateProject.tsx  # Project initialization
│       ├── RequirementInput.tsx # Where users upload text/files for AI context
│       ├── BRDOutput.tsx      # Evaluates and displays Gemini-generated BRDs
│       └── UserStoriesOutput.tsx # Evaluates and displays Azure OpenAI Agile stories
│
└── backend/                   # BACKEND API & SERVER
    ├── package.json           # Backend dependencies (Express, Mongoose, AI SDKs)
    ├── .env                   # Crucial Env Vars (Azure keys, Endpoints, Ports)
    ├── server.ts              # Express initialization (mongodb-memory-server loaded here)
    └── src/
        ├── controllers/       # BUSINESS LOGIC & AI PROMPTS
        │   ├── projectController.ts     # CRUD for projects
        │   ├── requirementController.ts # File uploads & requirement saving
        │   ├── brdController.ts         # Gemini AI calls & BRD logic
        │   └── userStoryController.ts   # Azure OpenAI calls & Agile logic
        ├── models/            # Mongoose Schemas (Project, Requirement, BRD, UserStory)
        ├── routes/            # Express Endpoint mapping
        └── utils/             # Helper tools (Azure Client instantiators)
```

---

## 🚀 5. How to Run the Project Locally

### 1. Backend Server Setup
The backend utilizes an in-memory MongoDB server, so you do not need Docker or Mongo installed locally.
Open a terminal and:
```bash
cd backend
npm install
npm run dev
```
*The backend will boot on `http://localhost:5000`.*

### 2. Frontend Server Setup
Open a second terminal at the root directory:
```bash
npm install
npm run dev
```
*The frontend will boot on `http://localhost:5173`. You can immediately register a dummy account and begin testing.*

### 3. Environment Variables (`backend/.env`)
Your `.env` in the `/backend` folder handles the AI routing. Ensure it looks like this:
```env
# Azure OpenAI (For Agile/User Story Generation)
AZURE_OPENAI_API_KEY=your_azure_key
AZURE_OPENAI_ENDPOINT=your_azure_endpoint
AZURE_OPENAI_DEPLOYMENT=gpt-4.1-mini # Or your chosen model

# App Config
PORT=5000

# Secondary AI System (if Gemini is active in brdController)
GEMINI_API_KEY=your_gemini_key
```

---

## 🤖 Note to Assisting AI (ChatGPT / Claude / Gemini)
If a user pastes this document to you, know that this application is a **working minimum-viable-product**.
Your role in assisting the user moving forward is likely either:
1. **Refining AI Prompts:** Improving the prompt structures injected into Gemini/Azure OpenAI inside the backend controllers.
2. **Feature Additions:** Adding features like Export Options (PDF/Word), tighter Authorization middleware, or connecting a real MongoDB Atlas URI.
3. **UI/UX Polishing:** Improving how the Markdown is displayed in `BRDOutput.tsx` and `UserStoriesOutput.tsx` utilizing Tailwind CSS.
