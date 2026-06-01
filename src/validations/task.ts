import { z } from 'zod';

export const createTaskSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().min(5, 'Description must be at least 5 characters'),
  assignedTo: z.string().min(1, 'Please select an employee to assign this task'),
  priority: z.enum(['low', 'medium', 'high']).default('medium'),
  dueDate: z.string().min(1, 'Please select a due date'),
});

export const updateTaskStatusSchema = z.object({
  status: z.enum(['pending', 'in-progress', 'completed']),
  progress: z.number().min(0).max(100).default(0),
});

export const editTaskSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').optional(),
  description: z.string().min(5, 'Description must be at least 5 characters').optional(),
  assignedTo: z.string().min(1, 'Employee is required').optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  status: z.enum(['pending', 'in-progress', 'completed']).optional(),
  progress: z.number().min(0).max(100).optional(),
  dueDate: z.string().optional(),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskStatusInput = z.infer<typeof updateTaskStatusSchema>;
export type EditTaskInput = z.infer<typeof editTaskSchema>;
