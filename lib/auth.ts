import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { getMongoDB } from "./db/mongodb";
import { env } from "./env";
import { loginSchema, registerSchema } from "@/lib/validations/auth";
import { createAuthMiddleware, APIError } from "better-auth/api";
import { ObjectId } from "mongodb";

const { client, db } = await getMongoDB();

export const auth = betterAuth({
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,

  trustedOrigins: [env.BETTER_AUTH_URL!],

  database: mongodbAdapter(db, {
    client,
  }),

  advanced: {
    database: {
      joins: true,
    },
  },

  emailAndPassword: {
    enabled: true,
  },

  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
    cookieCache: {
      enabled: true,
      maxAge: 60 * 5,
    },
  },

  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "customer",
        input: true,
      },
      location: {
        type: "json",
        required: true,
        input: true,
      },
    },
  },

  plugins: [nextCookies()],

  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/sign-up/email") {
        const parsed = registerSchema.safeParse(ctx.body);
        if (!parsed.success) {
          throw new APIError("BAD_REQUEST", {
            message: parsed.error.issues[0]?.message || "Invalid sign-up data",
          });
        }
      }

      if (ctx.path === "/sign-in/email") {
        const parsed = loginSchema.safeParse(ctx.body);
        if (!parsed.success) {
          throw new APIError("BAD_REQUEST", {
            message: parsed.error.issues[0]?.message || "Invalid credentials provided",
          });
        }
      }
    }),
  },

  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          const loc = typeof user.location === "string" ? JSON.parse(user.location) : user.location
          await db.collection("user").updateOne({_id: new ObjectId(user.id)}, {$set: {location: loc}})
        },
      },
    },
  },
});
