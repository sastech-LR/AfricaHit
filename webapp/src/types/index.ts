export interface Track {
  id: string;
  title: string;
  artist: string;
  album?: string;
  genre?: string;
  coverUrl?: string;
  audioUrl: string;
  duration?: number;
  plays: number;
  featured: boolean;
  uploadedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface Video {
  id: string;
  title: string;
  artist: string;
  genre?: string;
  thumbnailUrl?: string;
  videoUrl: string;
  duration?: number;
  views: number;
  featured: boolean;
  uploadedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface NewsPost {
  id: string;
  title: string;
  content: string;
  excerpt?: string;
  imageUrl?: string;
  category: string;
  featured: boolean;
  publishedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminStats {
  tracks: number;
  videos: number;
  news: number;
  users: number;
  totalPlays: number;
  totalViews: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
  emailVerified: boolean;
}
