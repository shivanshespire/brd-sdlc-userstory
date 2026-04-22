import { Router } from "express";
import { generateUserStories, getUserStories } from "../controllers/userStoryController";
import { protect } from "../middleware/authMiddleware";

const router = Router();

router.post("/generate", protect, generateUserStories);
router.get("/:projectId", protect, getUserStories);

export default router;
