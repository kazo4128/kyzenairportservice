import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { readFileSync } from "fs";
import { join } from "path";

function getAdminCredentials(): { username: string; hash: string } | null {
  // Prefer .admin-auth file (avoids $ corruption in .env.local)
  try {
    const lines = readFileSync(join(process.cwd(), ".admin-auth"), "utf8")
      .trim()
      .split("\n");
    if (lines.length >= 2 && lines[0] && lines[1]) {
      return { username: lines[0].trim(), hash: lines[1].trim() };
    }
  } catch {
    // fall through to env vars
  }

  const username = process.env.ADMIN_USERNAME || process.env.ADMIN_EMAIL;
  const hash = process.env.ADMIN_PASSWORD_HASH;
  if (!username || !hash) return null;
  return { username: username.trim(), hash: hash.trim() };
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) {
          return null;
        }

        const admin = getAdminCredentials();
        if (!admin) {
          console.error("[AUTH] Admin credentials not configured");
          return null;
        }

        if (credentials.username.trim() !== admin.username) {
          return null;
        }

        let passwordMatch = false;
        try {
          passwordMatch = await bcrypt.compare(
            credentials.password,
            admin.hash
          );
        } catch {
          console.error("[AUTH] Invalid password hash configuration");
          return null;
        }

        if (!passwordMatch) {
          return null;
        }

        return {
          id: "1",
          email: admin.username,
          name: "Kyzen Admin",
        };
      },
    }),
  ],
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60, // 24 hours
  },
  pages: {
    signIn: "/admin/login",
    error: "/admin/login",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = "admin";
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user = {
          ...session.user,
          // @ts-expect-error — extending session type
          role: token.role,
        };
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};
