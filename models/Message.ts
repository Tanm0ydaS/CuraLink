import mongoose from "mongoose";

const MessageSchema = new mongoose.Schema({
  conversationId: { type: String, required: true, index: true },
  from: { type: String, required: true },
  to: { type: String },
  text: { type: String, required: true },
  read: { type: Boolean, default: false },
}, { timestamps: true });

MessageSchema.index({ conversationId: 1, createdAt: 1 });

const modelName = "Message";
export default (mongoose.models[modelName] as any) || mongoose.model(modelName, MessageSchema);
