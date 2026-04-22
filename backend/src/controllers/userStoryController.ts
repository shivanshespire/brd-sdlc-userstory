import { Response } from "express";
import { AuthRequest } from "../middleware/authMiddleware";
import getClient from "../utils/azureOpenAI";
import UserStory from "../models/UserStory";

export const generateUserStories = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { projectId, brdContent } = req.body;

    if (!projectId || !brdContent) {
      res.status(400).json({ message: "projectId and brdContent are required" });
      return;
    }

    const client = getClient();

    const prompt = `You are a Senior Product Manager and Agile Expert.

Based on the following Business Requirement Document (BRD), generate HIGH-QUALITY Agile User Stories and Task Breakdown.

BRD:
${brdContent}

---

## OUTPUT REQUIREMENTS

Generate structured output in MARKDOWN with the following format:

# User Stories & Task Breakdown

## 1. Epics
- Define major epics derived from the system

## 2. User Stories (STRICT FORMAT)

For each story:

### User Story ID: US-001  
**Title:** Short title  

**As a** [user role]  
**I want to** [goal]  
**So that** [benefit]  

**Acceptance Criteria:**
- Clear, testable conditions
- Use bullet points

---

## 3. Task Breakdown (VERY IMPORTANT)

For EACH user story, break into:

### Tasks:
- Frontend Tasks
- Backend Tasks
- API Tasks
- Database Tasks
- AI/Processing Tasks (if applicable)

Each task should:
- Be actionable
- Be developer-ready

---

## 4. Testing Scenarios

For EACH user story include:

- Positive test cases
- Negative test cases
- Edge cases

---

## STRICT RULES

- Do NOT generate vague content
- Do NOT repeat BRD
- Ensure stories map directly to BRD features
- Maintain professional Agile format
- Ensure coverage of full system (frontend + backend + AI)

---

Return clean markdown only.`;

    const aiResponse = await client.chat.completions.create({
      model: process.env.AZURE_OPENAI_DEPLOYMENT || "gpt-4.1-mini",
      messages: [
        {
          role: "system",
          content: "You are a Senior Product Manager and Agile Expert.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 3000,
    });

    const generatedContent = aiResponse.choices[0]?.message?.content || "Failed to generate User Stories.";

    // Save to DB
    const newUserStory = new UserStory({
      projectId,
      content: generatedContent,
    });

    const savedStory = await newUserStory.save();

    res.status(201).json(savedStory);
  } catch (error: any) {
    console.error("Error generating User Stories:", error);
    res.status(500).json({ message: "Error generating User Stories", error: error.message });
  }
};

export const getUserStories = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { projectId } = req.params;
    const stories = await UserStory.find({ projectId }).sort({ createdAt: -1 });
    res.json(stories);
  } catch (error: any) {
    res.status(500).json({ message: "Error fetching User Stories", error: error.message });
  }
};
