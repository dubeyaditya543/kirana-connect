import z from "zod";
import { locationSchema } from "@/lib/validations/model";

export const registerSchema = z.object({
  name: z.string().min(1, "name is required"),
  email: z.email("please enter a valid email"),
  password: z.string().min(8, "password must be at least 8 chars long").max(16, "password must be at most 16 chars long"),
  role: z.optional(z.enum(["seller", "customer"])).default("customer"),
  location: locationSchema
})

export const loginSchema = z.object({
  email: z.string().min(1, "email is required"),
  password: z.string().min(1, "password is required")
})

export type RegisterFormValues = z.infer<typeof registerSchema>
export type LoginFormValues = z.infer<typeof loginSchema>