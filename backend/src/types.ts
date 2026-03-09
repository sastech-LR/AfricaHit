import { z } from "zod";

// Track schemas
export const CreateTrackSchema = z.object({
  title: z.string().min(1),
  artist: z.string().min(1),
  album: z.string().optional(),
  genre: z.string().optional(),
  coverUrl: z.string().url().optional(),
  audioUrl: z.string().url(),
  duration: z.number().int().optional(),
  featured: z.boolean().optional().default(false),
});

export const UpdateTrackSchema = CreateTrackSchema.partial();

// Video schemas
export const CreateVideoSchema = z.object({
  title: z.string().min(1),
  artist: z.string().min(1),
  genre: z.string().optional(),
  thumbnailUrl: z.string().url().optional(),
  videoUrl: z.string().url(),
  duration: z.number().int().optional(),
  featured: z.boolean().optional().default(false),
});

export const UpdateVideoSchema = CreateVideoSchema.partial();

// NewsPost schemas
export const CreateNewsPostSchema = z.object({
  title: z.string().min(1),
  content: z.string().min(1),
  excerpt: z.string().optional(),
  imageUrl: z.string().url().optional(),
  category: z.string().optional().default("general"),
  featured: z.boolean().optional().default(false),
});

export const UpdateNewsPostSchema = CreateNewsPostSchema.partial();

// Types
export type CreateTrack = z.infer<typeof CreateTrackSchema>;
export type UpdateTrack = z.infer<typeof UpdateTrackSchema>;
export type CreateVideo = z.infer<typeof CreateVideoSchema>;
export type UpdateVideo = z.infer<typeof UpdateVideoSchema>;
export type CreateNewsPost = z.infer<typeof CreateNewsPostSchema>;
export type UpdateNewsPost = z.infer<typeof UpdateNewsPostSchema>;
