import mongoose, { Document, Schema } from "mongoose";

export interface IUserStory extends Document {
  projectId: string;
  brdVersion?: string;
  content: string;
  createdAt: Date;
}

const UserStorySchema: Schema = new Schema({
  projectId: { type: String, required: true },
  brdVersion: { type: String, required: false },
  content: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model<IUserStory>("UserStory", UserStorySchema);
