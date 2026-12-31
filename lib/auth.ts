import { betterAuth } from "better-auth"
import { mongodbAdapter } from "better-auth/adapters/mongodb"
import { nextCookies } from "better-auth/next-js"
import { jwt } from "better-auth/plugins"
import { getMongoClient, getMongoDb } from "./db"

const baseUrl = (
  process.env.BETTER_AUTH_URL ||
  process.env.NEXT_PUBLIC_APP_URL ||
  "http://localhost:3000"
).replace(/\/+$/, "")

const socialProviders: Record<string, { clientId: string; clientSecret: string }> = {}
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  socialProviders.google = {
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  }
}

export const auth = betterAuth({
  baseURL: baseUrl,
  secret: process.env.BETTER_AUTH_SECRET,
  database: mongodbAdapter(getMongoDb(), {
    client: getMongoClient(),
    transaction: false,
  }),
  trustedOrigins: [baseUrl],
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },
  socialProviders,
  user: {
    modelName: "users",
    additionalFields: {
      role: {
        type: ["user", "seller", "admin"],
        defaultValue: "user",
        input: true,
      },
      sellerStatus: {
        type: ["pending", "approved", "rejected"],
        required: false,
        defaultValue: null,
        input: false,
      },
      profileImage: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
      },
      phone: {
        type: "string",
        required: false,
        defaultValue: "",
        input: false,
      },
      address: {
        type: "string",
        required: false,
        defaultValue: "",
        input: false,
      },
      businessName: {
        type: "string",
        required: false,
        defaultValue: "",
        input: false,
      },
      businessDescription: {
        type: "string",
        required: false,
        defaultValue: "",
        input: false,
      },
      isBanned: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // Never permit self-assignment to admin role on sign-up
          const requestedRole = user.role === "seller" ? "seller" : "user"
          return {
            data: {
              ...user,
              role: requestedRole,
              sellerStatus: requestedRole === "seller" ? "pending" : null,
              profileImage:
                (typeof user.profileImage === "string" && user.profileImage) ||
                (typeof user.image === "string" && user.image) ||
                "",
              phone: "",
              address: "",
              businessName: "",
              businessDescription: "",
              isBanned: false,
              wishlist: [],
            },
          }
        },
      },
    },
  },
  plugins: [jwt(), nextCookies()],
})

export type AuthSession = typeof auth.$Infer.Session
