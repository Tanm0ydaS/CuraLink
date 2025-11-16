// models/User.ts
import mongoose, { Document, Model } from "mongoose";

export type Role = "patient" | "doctor" | "admin" | "staff";

export interface IUserProfile {
  phone?: string;
  bio?: string;
  specialties?: string[];
  location?: string;
  avatarUrl?: string;
  [key: string]: any;
}

export interface IUser extends Document {
  name?: string;
  email: string;
  password?: string;
  role: Role;
  profile: IUserProfile;
  createdAt?: Date;
  updatedAt?: Date;
}

const UserProfileSchema = new mongoose.Schema<IUserProfile>(
  {
    phone: { type: String, trim: true, default: "" },
    bio: { type: String, default: "" },
    specialties: { type: [String], default: [] },
    location: { type: String, default: "" },
    avatarUrl: { type: String, default: "" },
  },
  { _id: false }
);

const UserSchema = new mongoose.Schema<IUser>(
  {
    name: { type: String, trim: true, default: "" },
    email: { type: String, trim: true, required: true, unique: true, lowercase: true },
    password: { type: String },
    role: { type: String, enum: ["patient", "doctor", "admin", "staff"], default: "patient" },
    profile: { type: UserProfileSchema, default: {} },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform(doc: any, ret: any) {
        // ret may be any shape when using lean() or toJSON; keep this robust
        if (ret == null) return ret;

        // expose `id` instead of `_id`
        if (ret._id !== undefined) {
          ret.id = String(ret._id);
          delete ret._id;
        }

        // remove mongoose internals
        if (ret.__v !== undefined) {
          delete ret.__v;
        }

        // never expose password hash
        if (ret.password !== undefined) {
          delete ret.password;
        }

        return ret;
      },
    },
    toObject: {
      virtuals: true,
      transform(doc: any, ret: any) {
        if (ret == null) return ret;
        if (ret._id !== undefined) {
          ret.id = String(ret._id);
          delete ret._id;
        }
        if (ret.__v !== undefined) {
          delete ret.__v;
        }
        if (ret.password !== undefined) {
          delete ret.password;
        }
        return ret;
      },
    },
  }
);

// Indexes
UserSchema.index({ email: 1 });

// Prevent model overwrite upon hot-reload in development
const modelName = "User";
const UserModel: Model<IUser> =
  (mongoose.models[modelName] as Model<IUser>) || mongoose.model<IUser>(modelName, UserSchema);

export default UserModel;
