import { z } from "zod";

// schema de validation pour créer une tâche
export const NewTaskSchema = z.object({
  title: z
    .string({
      error: (issue) =>
        issue.input === undefined
          ? "Title is required"
          : "title must be a string",
    })
    .trim()
    .min(1, "Title is required"),
  done: z.boolean({ error: "done must be a boolean" }).default(false),
  dueDate: z.iso.date({ error: "Invalid dueDate" }).optional(),
});

// schema de validation pour mettre à jour une tâche
export const UpdateTaskSchema = z.strictObject(
  {
    title: z
      .string({ error: "title must be a string" })
      .trim()
      .min(1, "Title is required")
      .optional(),
    done: z.boolean({ error: "done must be a boolean" }).optional(),
    dueDate: z.iso.date({ error: "Invalid dueDate" }).optional(),
  },
  { error: "Unknown field" },
);
