import z from "zod"

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "testing"]).default("development"),
  MONGODB_URI: z.string().min(1, "MONGODB_URI is required"),
  BETTER_AUTH_SECRET: z.string().min(1, "Secret is required"),
  BETTER_AUTH_URL: z.string().min(1, "Better Auth Url is required"),
  NEXT_PUBLIC_URL: z.string()
})

const parsed = envSchema.safeParse(process.env)

if(!parsed.success){
  console.error("Failed to verify env schema. Make sure all variables are in place and correct")
  throw new Error("Invalid env variables")
}

export const env = parsed.data