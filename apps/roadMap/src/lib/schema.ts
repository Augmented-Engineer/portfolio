import { z } from 'zod';

export const SubtaskSchema = z.object({
  id: z.string(),
  title: z.string(),
  completed: z.boolean().default(false),
}).catchall(z.any());

export const TaskSchema = z.object({
  id: z.string(),
  title: z.string(),
  completed: z.boolean().default(false),
  subtasks: z.array(SubtaskSchema).default([]),
}).catchall(z.any());

export const NoteSchema = z.object({
  id: z.string(),
  text: z.string(),
  createdAt: z.string(),
}).catchall(z.any());

export const GoalSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().default(''),
  category: z.string().default('Все'),
  horizon: z.string(), // Ослабляем проверку enum, чтобы старые данные не падали
  targetDate: z.string(),
  completed: z.boolean().default(false),
  tasks: z.array(TaskSchema).default([]),
  notes: z.array(NoteSchema).optional().default([]),
}).catchall(z.any());

export const RoadmapDataSchema = z.array(GoalSchema);

export type ValidatedRoadmapData = z.infer<typeof RoadmapDataSchema>;
