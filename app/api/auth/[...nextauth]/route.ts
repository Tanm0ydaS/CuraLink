// app/api/auth/[...nextauth]/route.ts
import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { NextAuthOptions } from "next-auth";
import { compare } from "bcryptjs";
import { connectDB } from "../../../../lib/db";
import User from "../../../../models/User";

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
  },
  providers: [
    CredentialsProvider({
      // The name to display on the sign-in form (e.g. "Sign in with...")
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email", placeholder: "you@example.com" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, req) {
        if (!credentials) return null;
        const { email, password } = credentials as { email: string; password: string };

        await connectDB();

        const user = await User.findOne({ email }).lean();
        if (!user || !user.password) {
          return null;
        }

        const isValid = await compare(password, user.password);
        if (!isValid) return null;

        // return a minimal user object that will be encoded in the JWT
        return {
          id: String(user._id),
          email: user.email,
          name: user.name,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      // first time jwt callback (after sign in) receives user
      if (user) {
        token.role = (user as any).role;
        token.name = (user as any).name || token.name;
      }
      return token;
    },
    async session({ session, token }) {
      // Make role available in session on client & server
      (session as any).user = session.user || {};
      (session as any).user.id = token.sub;
      (session as any).user.role = (token as any).role;
      (session as any).user.name = token.name || session.user?.name;
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
  pages: {
    // we will create our own custom pages later; for now NextAuth default page will show
    signIn: "/auth/signin",
  },
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
