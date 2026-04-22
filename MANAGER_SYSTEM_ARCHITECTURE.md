# System Architecture & Application Workflow Guide

**Prepared For:** Technical Management & Leadership
**Application:** AI-Powered Business Requirement Document (BRD) & Agile SDLC Generator
**Architecture Type:** Monolithic Full-Stack (MERN) with Multi-Agent AI Integration

---

## 🏗️ 1. High-Level System Architecture

The application is structured into three distinct layers: The Client (Frontend), the API Server (Backend), and the AI Intelligent Agents.

1. **Frontend (Presentation Layer)**
   - **Framework:** React 19, TypeScript, Vite.
   - **Styling:** Tailwind CSS, Radix UI.
   - **Responsibility:** Handles all user interactions, file staging, and renders the AI markdown responses into beautiful enterprise views.

2. **Backend (Business Logic Layer)**
   - **Framework:** Node.js, Express.js.
   - **Database:** MongoDB (Running locally via `mongodb-memory-server` for rapid prototyping, seamlessly migratable to MongoDB Atlas).
   - **Responsibility:** Secures endpoints, proxies all AI traffic (to keep API keys secure), processes file uploads (`multer`), and manages database CRUD operations.

3. **AI Layer (Intelligent Processing)**
   - **Google Gemini API Controller:** Consumes massive blocks of unstructured text (meeting notes, old docs) and structurizes them into a formal BRD.
   - **Azure OpenAI Controller:** Uses complex logic breakdown rules (`gpt-4.1-mini`) to read formal BRDs and output strict Agile development tasks (User Stories, Epics, Testing Scenarios).

---

## ⚙️ 2. Step-by-Step Component Workflow & Code Mapping

This section outlines exactly what happens underneath the hood during the core user workflow.

### Step 1: Initiating a Project
* **User Action:** The user navigates to the Dashboard and clicks **"Create Project"**. They fill out Project Name, Client, Geography, and Owner.
* **Frontend Code:** `src/pages/CreateProject.tsx` (Form submission triggers `handleSubmit`).
* **Backend Connection:** Sends a `POST /api/projects` request.
* **Backend Code:** `backend/src/controllers/projectController.ts`.
* **Result:** A new Project document is born in MongoDB. State is updated globally in the React App.

---

### Step 2: Harvesting Context & Requirements
* **User Action:** The user navigates to the **"Requirement Input"** page, selects their project, and begins adding meeting transcripts, external URLs, and uploading file documents (`.txt`, `.pdf`). They click the **"Save to Project"** button.
* **Frontend Code:** `src/pages/RequirementInput.tsx` (Triggered by `handleAddRequirement`).
* **Backend Connection:** Sends a multipart form-data `POST /api/requirements`.
* **Backend Code:** `backend/src/controllers/requirementController.ts` (Utilizes standard file-parsing mechanisms to extract text from uploads).
* **Result:** The database stores a chronological timeline of "Requirements" tied to the project, building the mental context for the AI.

---

### Step 3: Triggering AI BRD Generation
* **User Action:** On the Requirement Input page, the user clicks the primary **"Generate New BRD"** button.
* **Frontend Code:** `src/pages/RequirementInput.tsx` (Triggered by `handleGenerateBRD`).
* **Backend Connection:** Sends a `POST /api/brd/generate`.
* **Backend Code:** `backend/src/controllers/brdController.ts`.
* **What Exactly Happens Here? (Crucial System Logic):**
  1. **Aggregation:** The backend queries MongoDB for *every* Requirement ever submitted to that Project.
  2. **Prompt Assembly:** It loops through all text, links, and parsed file contents, flattening them into one massive `contextString`.
  3. **The AI Hand-off:** The backend calls Google's **Gemini API** (`gemini-2.5-flash`), injecting the `contextString` alongside a strict "System Prompt." The prompt strictly dictates: *"Act as a Senior Business Analyst. Return a markdown file with these exact headers: Project Overview, Objectives, Functional Requirements..."*
  4. **Save & Respond:** The markdown data yielded by Gemini is saved to MongoDB as a versioned BRD.

---

### Step 4: Reviewing & Editing the BRD
* **User Action:** The user is redirected to the BRD Output Screen. Here, they can read the cleanly formatted markdown document. If the AI made a mistake, they click **"Edit"**, alter the text, and click **"Save Changes"**.
* **Frontend Code:** `src/pages/BRDOutput.tsx` (UI rendered via `react-markdown`).
* **Backend Connection (On Save):** Sends a `PUT /api/brd/:id` to update the specific version.
* **Exporting to Word:** If the user clicks **"Export Word"**, the action is handled entirely on the Frontend (`handleDownloadWord`). The React app dynamically builds a valid MS Word HTML-Blob, forces a download, and saves it locally.

---

### Step 5: Finalizing & Generating Agile User Stories
* **User Action:** Once the user is satisfied with the BRD, they click the primary **"Finalize & Generate User Stories"** button inside the BRD Viewer.
* **Frontend Code:** `src/pages/BRDOutput.tsx` (Triggered by `handleGenerateStories`).
* **Backend Connection:** Sends a `POST /api/user-stories/generate` carrying the *entire finalized Markdown BRD* in the request body.
* **Backend Code:** `backend/src/controllers/userStoryController.ts`.
* **What Exactly Happens Here?:**
  1. **The AI Hand-off:** Instead of Gemini, the backend initializes an **Azure OpenAI** client. High-level reasoning models (like `gpt-4.1-mini`) are significantly better at structural logic breakdowns than standard LLMs.
  2. **Prompt Execution:** The backend commands Azure OpenAI with the injected BRD: *"Act as a Senior Product Manager. Read this BRD and break it down into Epics, User Stories (As a... I want to... format), Task Breakdowns (Frontend, Backend, DB Tasks), and Testing Scenarios."*
  3. **Result:** The Agile structure is saved to MongoDB.

---

### Step 6: Reviewing Agile Tasks
* **User Action:** The user completes the pipeline at the User Stories output screen, viewing their development tasks.
* **Frontend Code:** `src/pages/UserStoriesOutput.tsx`.
* **Result:** Management and Engineers now possess immediate, actionable, and test-ready development cards generated from unstructured meeting notes in a matter of seconds.

---

## 📈 System Flow Summary

**[RAW INPUTS]** -> *RequirementInput.tsx* -> `requirementController.ts` -> **[MONGODB]**
**[MONGODB]** -> `brdController.ts` -> **[GOOGLE GEMINI]** -> *BRDOutput.tsx*
*BRDOutput.tsx* -> `userStoryController.ts` -> **[AZURE OPENAI]** -> *UserStoriesOutput.tsx* -> **[FINAL AGILE ASSETS]**
