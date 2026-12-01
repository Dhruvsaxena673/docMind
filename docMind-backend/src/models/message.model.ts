import mongoose, { Schema, Document as MongooseDocument } from "mongoose";

export interface IMessageSource {
  citation: number;
  pageNumber: number;
  text: string;
  score: number;
}

export interface IMessage extends MongooseDocument {
  document: mongoose.Types.ObjectId;
  owner: mongoose.Types.ObjectId;
  role: "user" | "assistant";
  content: string;
  answerable?: boolean;
  sources: IMessageSource[];
}

const sourceSchema = new Schema<IMessageSource>(
  {
    citation: { type: Number, required: true },
    pageNumber: { type: Number, required: true },
    text: { type: String, required: true },
    score: { type: Number, required: true },
  },
  { _id: false }
);

const messageSchema = new Schema<IMessage>(
  {
    document: { type: Schema.Types.ObjectId, ref: "Document", required: true, index: true },
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    role: { type: String, enum: ["user", "assistant"], required: true },
    content: { type: String, required: true },
    answerable: { type: Boolean },
    sources: { type: [sourceSchema], default: [] },
  },
  { timestamps: true }
);

export const Message = mongoose.model<IMessage>("Message", messageSchema);