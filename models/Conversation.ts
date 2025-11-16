import mongoose from "mongoose";

const ConversationSchema = new mongoose.Schema({
  participants: { type: [String], required: true, index: true },
  lastMessage: { type: String },
  title: { type: String },
}, { timestamps: true });

const modelName = "Conversation";
export default (mongoose.models[modelName] as any) || mongoose.model(modelName, ConversationSchema);
