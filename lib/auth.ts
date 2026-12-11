import NextAuth, { NextAuthConfig } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import prisma from "@/lib/prisma";
import { authenticateCredentials, refreshUserTokenStatus } from "@/logic/auth";

export const STATUS_REFRESH_MS = 60_000;

export const authConfig: NextAuthConfig = {
  adapter: PrismaAdapter(prisma) as NextAuthConfig["adapter"],
  secret: process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET,
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }
        return authenticateCredentials(String(credentials.email), credentials.password as string);
      },
    }),
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user }) {
      // Initial login: user is present
      if (user) {
        token.id = user.id;
        token.role = (user as { role: string }).role;
        token.isApproved = (user as { isApproved?: boolean }).isApproved ?? true;
        token.statusCheckedAt = Date.now();
        return token;
      }

      if (!token.id) {
        return token;
      }

      const now = Date.now();
      const lastChecked = typeof token.statusCheckedAt === "number" ? token.statusCheckedAt : 0;

      // Only re-verify against DB if more than STATUS_REFRESH_MS has passed
      if (now - lastChecked > STATUS_REFRESH_MS) {
        try {
          const refreshed = await refreshUserTokenStatus(token.id as string, token.role as string | undefined);
          if (!refreshed) return null;
          if (refreshed.isApproved !== undefined) token.isApproved = refreshed.isApproved;
          token.role = refreshed.role;
          token.statusCheckedAt = now;
        } catch (error) {
          // Fail-open for availability: log error and return old token without updating statusCheckedAt so next request retries
          console.error("Error refreshing member token status:", error);
          return token;
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
        session.user.isApproved = token.isApproved as boolean;
      }
      return session;
    },
    async redirect({ url, baseUrl }) {
      if (url.startsWith("/")) return `${baseUrl}${url}`;
      if (new URL(url).origin === baseUrl) return url;
      return baseUrl;
    },
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
};

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);
