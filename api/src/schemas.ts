import { z } from "zod";

export const NewTaskSchema = z.object({
  title: z
    .string({ error: "Title is required" })
    .trim()
    .min(1, "Title is required"),
  done: z
    .boolean({ error: "done must be a boolean" })
    .default(false),  
  dueDate: z
    .iso.date({ error: "Invalid dueDate" })
    .optional(),
})