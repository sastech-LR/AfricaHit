import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Track, Video, NewsPost, AdminStats, User } from "@/types";
import { Layout } from "@/components/Layout";

type Tab = "overview" | "tracks" | "videos" | "news" | "users";

export default function AdminDashboard() {
  const [tab, setTab] = useState<Tab>("overview");

  const { data: stats } = useQuery({
    queryKey: ["admin", "stats"],
    queryFn: () => api.get<AdminStats>("/api/admin/stats"),
  });

  const tabs: { id: Tab; label: string; icon: string }[] = [
    { id: "overview", label: "Overview", icon: "📊" },
    { id: "tracks", label: "Tracks", icon: "🎵" },
    { id: "videos", label: "Videos", icon: "🎬" },
    { id: "news", label: "News", icon: "📰" },
    { id: "users", label: "Users", icon: "👥" },
  ];

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-black text-white mb-1">Admin Dashboard <span className="text-yellow-400">⚙️</span></h1>
          <p className="text-gray-400">Manage all content for AfricaHit</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-900/50 rounded-xl p-1 mb-8 overflow-x-auto">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex-shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                tab === t.id ? "bg-yellow-400 text-black" : "text-gray-400 hover:text-white"
              }`}
            >
              <span>{t.icon}</span>{t.label}
            </button>
          ))}
        </div>

        {tab === "overview" ? <OverviewTab stats={stats} /> : null}
        {tab === "tracks" ? <TracksTab /> : null}
        {tab === "videos" ? <VideosTab /> : null}
        {tab === "news" ? <NewsTab /> : null}
        {tab === "users" ? <UsersTab /> : null}
      </div>
    </Layout>
  );
}

function StatCard({ icon, label, value }: { icon: string; label: string; value: string | number }) {
  return (
    <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
      <div className="text-3xl mb-3">{icon}</div>
      <div className="text-2xl font-black text-white">{typeof value === "number" ? value.toLocaleString() : value}</div>
      <div className="text-gray-400 text-sm mt-1">{label}</div>
    </div>
  );
}

function OverviewTab({ stats }: { stats?: AdminStats }) {
  return (
    <div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard icon="🎵" label="Total Tracks" value={stats?.tracks ?? 0} />
        <StatCard icon="🎬" label="Total Videos" value={stats?.videos ?? 0} />
        <StatCard icon="📰" label="News Posts" value={stats?.news ?? 0} />
        <StatCard icon="👥" label="Users" value={stats?.users ?? 0} />
        <StatCard icon="▶️" label="Total Plays" value={stats?.totalPlays ?? 0} />
        <StatCard icon="👁️" label="Total Views" value={stats?.totalViews ?? 0} />
      </div>
      <div className="mt-8 bg-gray-900 rounded-xl p-6 border border-gray-800">
        <h2 className="font-bold text-white mb-2">AfricaHit Admin Panel</h2>
        <p className="text-gray-400 text-sm">Welcome to the AfricaHit admin dashboard. Use the tabs above to manage all content. Only admin accounts can access this area.</p>
        <div className="mt-4 text-gray-500 text-xs">
          <p>Admin: sokpahakinsaye@gmail.com</p>
          <p>Platform: AfricaHit by SASTech · Liberia 🇱🇷</p>
          <p>Founder: Akin S. Sokpah</p>
        </div>
      </div>
    </div>
  );
}

type TrackFormState = {
  title: string;
  artist: string;
  album: string;
  genre: string;
  coverUrl: string;
  audioUrl: string;
  featured: boolean;
};

function TracksTab() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<TrackFormState>({
    title: "", artist: "", album: "", genre: "", coverUrl: "", audioUrl: "", featured: false,
  });

  const { data: tracks = [], isLoading } = useQuery({
    queryKey: ["admin-tracks"],
    queryFn: () => api.get<Track[]>("/api/tracks"),
  });

  const createMut = useMutation({
    mutationFn: (data: TrackFormState) => api.post<Track>("/api/tracks", {
      ...data,
      coverUrl: data.coverUrl || undefined,
      album: data.album || undefined,
      genre: data.genre || undefined,
    }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-tracks"] });
      setShowForm(false);
      setForm({ title: "", artist: "", album: "", genre: "", coverUrl: "", audioUrl: "", featured: false });
    },
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => api.delete<null>(`/api/tracks/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-tracks"] }),
  });

  const toggleFeaturedMut = useMutation({
    mutationFn: ({ id, featured }: { id: string; featured: boolean }) =>
      api.put<Track>(`/api/tracks/${id}`, { featured }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-tracks"] }),
  });

  const trackFields: { key: keyof TrackFormState; label: string; placeholder: string }[] = [
    { key: "title", label: "Title *", placeholder: "Song title" },
    { key: "artist", label: "Artist *", placeholder: "Artist name" },
    { key: "album", label: "Album", placeholder: "Album name (optional)" },
    { key: "genre", label: "Genre", placeholder: "e.g. Afrobeats, Highlife" },
    { key: "audioUrl", label: "Audio URL *", placeholder: "https://..." },
    { key: "coverUrl", label: "Cover Image URL", placeholder: "https://..." },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-white">Manage Tracks</h2>
        <button onClick={() => setShowForm(!showForm)} className="px-4 py-2 bg-yellow-400 text-black font-semibold rounded-lg text-sm hover:bg-yellow-300">
          + Add Track
        </button>
      </div>

      {showForm ? (
        <div className="bg-gray-900 rounded-xl p-6 border border-gray-700 mb-6">
          <h3 className="font-bold text-white mb-4">Add New Track</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {trackFields.map(({ key, label, placeholder }) => (
              <div key={key}>
                <label className="block text-xs text-gray-400 mb-1">{label}</label>
                <input
                  type="text"
                  value={form[key] as string}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  placeholder={placeholder}
                  className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-yellow-400"
                />
              </div>
            ))}
          </div>
          <label className="flex items-center gap-2 mt-4 cursor-pointer">
            <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} className="accent-yellow-400" />
            <span className="text-sm text-gray-300">Featured track (shows on homepage)</span>
          </label>
          <div className="flex gap-3 mt-4">
            <button
              onClick={() => createMut.mutate(form)}
              disabled={createMut.isPending || !form.title || !form.artist || !form.audioUrl}
              className="px-4 py-2 bg-yellow-400 text-black font-semibold rounded-lg text-sm hover:bg-yellow-300 disabled:opacity-50"
            >
              {createMut.isPending ? "Adding..." : "Add Track"}
            </button>
            <button onClick={() => setShowForm(false)} className="px-4 py-2 border border-gray-700 text-gray-300 rounded-lg text-sm hover:border-gray-500">Cancel</button>
          </div>
          {createMut.isError ? <p className="text-red-400 text-sm mt-2">{(createMut.error as Error).message}</p> : null}
        </div>
      ) : null}

      {isLoading ? <p className="text-gray-400">Loading...</p> : (
        <div className="space-y-2">
          {tracks.length === 0 ? (
            <p className="text-gray-500 text-center py-10">No tracks yet. Add your first track!</p>
          ) : tracks.map((track) => (
            <div key={track.id} className="flex items-center gap-3 bg-gray-900 rounded-xl p-4 border border-gray-800">
              <div className="w-12 h-12 rounded-lg bg-gray-800 flex-shrink-0 overflow-hidden">
                {track.coverUrl ? (
                  <img src={track.coverUrl} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xl">🎵</div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-white text-sm truncate">{track.title}</div>
                <div className="text-gray-400 text-xs">{track.artist}{track.genre ? ` · ${track.genre}` : ""}</div>
                <div className="text-gray-600 text-xs">{track.plays.toLocaleString()} plays</div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                {track.featured ? (
                  <span className="text-xs bg-yellow-500/20 text-yellow-400 px-2 py-0.5 rounded-full">Featured</span>
                ) : (
                  <button onClick={() => toggleFeaturedMut.mutate({ id: track.id, featured: true })} className="text-xs text-gray-500 hover:text-yellow-400 px-2 py-0.5 rounded border border-gray-700 hover:border-yellow-500/50">Feature</button>
                )}
                <button
                  onClick={() => deleteMut.mutate(track.id)}
                  disabled={deleteMut.isPending}
                  className="text-xs text-red-400 hover:text-red-300 px-2 py-1 rounded border border-red-900/50 hover:border-red-500/50"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

type VideoFormState = {
  title: string;
  artist: string;
  genre: string;
  thumbnailUrl: string;
  videoUrl: string;
  featured: boolean;
};

function VideosTab() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<VideoFormState>({
    title: "", artist: "", genre: "", thumbnailUrl: "", videoUrl: "", featured: false,
  });

  const { data: videos = [], isLoading } = useQuery({
    queryKey: ["admin-videos"],
    queryFn: () => api.get<Video[]>("/api/videos"),
  });

  const createMut = useMutation({
    mutationFn: (data: VideoFormState) => api.post<Video>("/api/videos", {
      ...data,
      thumbnailUrl: data.thumbnailUrl || undefined,
      genre: data.genre || undefined,
    }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-videos"] });
      setShowForm(false);
      setForm({ title: "", artist: "", genre: "", thumbnailUrl: "", videoUrl: "", featured: false });
    },
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => api.delete<null>(`/api/videos/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-videos"] }),
  });

  const toggleFeaturedMut = useMutation({
    mutationFn: ({ id, featured }: { id: string; featured: boolean }) =>
      api.put<Video>(`/api/videos/${id}`, { featured }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-videos"] }),
  });

  const videoFields: { key: keyof VideoFormState; label: string; placeholder: string }[] = [
    { key: "title", label: "Title *", placeholder: "Video title" },
    { key: "artist", label: "Artist *", placeholder: "Artist name" },
    { key: "genre", label: "Genre", placeholder: "e.g. Afrobeats, Dance" },
    { key: "videoUrl", label: "Video URL *", placeholder: "https://..." },
    { key: "thumbnailUrl", label: "Thumbnail URL", placeholder: "https://..." },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-white">Manage Videos</h2>
        <button onClick={() => setShowForm(!showForm)} className="px-4 py-2 bg-yellow-400 text-black font-semibold rounded-lg text-sm hover:bg-yellow-300">
          + Add Video
        </button>
      </div>

      {showForm ? (
        <div className="bg-gray-900 rounded-xl p-6 border border-gray-700 mb-6">
          <h3 className="font-bold text-white mb-4">Add New Video</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {videoFields.map(({ key, label, placeholder }) => (
              <div key={key}>
                <label className="block text-xs text-gray-400 mb-1">{label}</label>
                <input
                  type="text"
                  value={form[key] as string}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  placeholder={placeholder}
                  className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-yellow-400"
                />
              </div>
            ))}
          </div>
          <label className="flex items-center gap-2 mt-4 cursor-pointer">
            <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} className="accent-yellow-400" />
            <span className="text-sm text-gray-300">Featured video (shows on homepage)</span>
          </label>
          <div className="flex gap-3 mt-4">
            <button
              onClick={() => createMut.mutate(form)}
              disabled={createMut.isPending || !form.title || !form.artist || !form.videoUrl}
              className="px-4 py-2 bg-yellow-400 text-black font-semibold rounded-lg text-sm hover:bg-yellow-300 disabled:opacity-50"
            >
              {createMut.isPending ? "Adding..." : "Add Video"}
            </button>
            <button onClick={() => setShowForm(false)} className="px-4 py-2 border border-gray-700 text-gray-300 rounded-lg text-sm hover:border-gray-500">Cancel</button>
          </div>
          {createMut.isError ? <p className="text-red-400 text-sm mt-2">{(createMut.error as Error).message}</p> : null}
        </div>
      ) : null}

      {isLoading ? <p className="text-gray-400">Loading...</p> : (
        <div className="space-y-2">
          {videos.length === 0 ? (
            <p className="text-gray-500 text-center py-10">No videos yet. Add your first video!</p>
          ) : videos.map((video) => (
            <div key={video.id} className="flex items-center gap-3 bg-gray-900 rounded-xl p-4 border border-gray-800">
              <div className="w-20 h-12 rounded-lg bg-gray-800 flex-shrink-0 overflow-hidden">
                {video.thumbnailUrl ? (
                  <img src={video.thumbnailUrl} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xl">🎬</div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-white text-sm truncate">{video.title}</div>
                <div className="text-gray-400 text-xs">{video.artist}{video.genre ? ` · ${video.genre}` : ""}</div>
                <div className="text-gray-600 text-xs">{video.views.toLocaleString()} views</div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                {video.featured ? (
                  <span className="text-xs bg-yellow-500/20 text-yellow-400 px-2 py-0.5 rounded-full">Featured</span>
                ) : (
                  <button onClick={() => toggleFeaturedMut.mutate({ id: video.id, featured: true })} className="text-xs text-gray-500 hover:text-yellow-400 px-2 py-0.5 rounded border border-gray-700 hover:border-yellow-500/50">Feature</button>
                )}
                <button
                  onClick={() => deleteMut.mutate(video.id)}
                  disabled={deleteMut.isPending}
                  className="text-xs text-red-400 hover:text-red-300 px-2 py-1 rounded border border-red-900/50 hover:border-red-500/50"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

type NewsFormState = {
  title: string;
  content: string;
  excerpt: string;
  imageUrl: string;
  category: string;
  featured: boolean;
};

function NewsTab() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<NewsFormState>({
    title: "", content: "", excerpt: "", imageUrl: "", category: "general", featured: false,
  });

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ["admin-news"],
    queryFn: () => api.get<NewsPost[]>("/api/news"),
  });

  const createMut = useMutation({
    mutationFn: (data: NewsFormState) => api.post<NewsPost>("/api/news", {
      ...data,
      imageUrl: data.imageUrl || undefined,
      excerpt: data.excerpt || undefined,
    }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-news"] });
      setShowForm(false);
      setForm({ title: "", content: "", excerpt: "", imageUrl: "", category: "general", featured: false });
    },
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => api.delete<null>(`/api/news/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-news"] }),
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-white">Manage News</h2>
        <button onClick={() => setShowForm(!showForm)} className="px-4 py-2 bg-yellow-400 text-black font-semibold rounded-lg text-sm hover:bg-yellow-300">
          + Add Article
        </button>
      </div>

      {showForm ? (
        <div className="bg-gray-900 rounded-xl p-6 border border-gray-700 mb-6">
          <h3 className="font-bold text-white mb-4">Write News Article</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Title *</label>
              <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Article title" className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-yellow-400" />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Excerpt (short description)</label>
              <input type="text" value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} placeholder="Short summary..." className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-yellow-400" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Category</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-yellow-400">
                  <option value="general">General</option>
                  <option value="music">Music</option>
                  <option value="video">Video</option>
                  <option value="entertainment">Entertainment</option>
                  <option value="liberia">Liberia</option>
                  <option value="africa">Africa</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Image URL</label>
                <input type="text" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} placeholder="https://..." className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-yellow-400" />
              </div>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Content *</label>
              <textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} placeholder="Write the full article content here..." rows={6} className="w-full bg-black border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-yellow-400 resize-none" />
            </div>
          </div>
          <label className="flex items-center gap-2 mt-3 cursor-pointer">
            <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} className="accent-yellow-400" />
            <span className="text-sm text-gray-300">Feature this article (shows on homepage)</span>
          </label>
          <div className="flex gap-3 mt-4">
            <button
              onClick={() => createMut.mutate(form)}
              disabled={createMut.isPending || !form.title || !form.content}
              className="px-4 py-2 bg-yellow-400 text-black font-semibold rounded-lg text-sm hover:bg-yellow-300 disabled:opacity-50"
            >
              {createMut.isPending ? "Publishing..." : "Publish Article"}
            </button>
            <button onClick={() => setShowForm(false)} className="px-4 py-2 border border-gray-700 text-gray-300 rounded-lg text-sm hover:border-gray-500">Cancel</button>
          </div>
          {createMut.isError ? <p className="text-red-400 text-sm mt-2">{(createMut.error as Error).message}</p> : null}
        </div>
      ) : null}

      {isLoading ? <p className="text-gray-400">Loading...</p> : (
        <div className="space-y-2">
          {posts.length === 0 ? (
            <p className="text-gray-500 text-center py-10">No articles yet. Write your first article!</p>
          ) : posts.map((post) => (
            <div key={post.id} className="flex items-center gap-3 bg-gray-900 rounded-xl p-4 border border-gray-800">
              {post.imageUrl ? (
                <img src={post.imageUrl} alt="" className="w-16 h-16 rounded-lg object-cover flex-shrink-0" />
              ) : null}
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-white text-sm truncate">{post.title}</div>
                <div className="text-gray-400 text-xs capitalize">{post.category}</div>
                <div className="text-gray-600 text-xs">{new Date(post.createdAt).toLocaleDateString()}</div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                {post.featured ? <span className="text-xs bg-yellow-500/20 text-yellow-400 px-2 py-0.5 rounded-full">Featured</span> : null}
                <button
                  onClick={() => deleteMut.mutate(post.id)}
                  disabled={deleteMut.isPending}
                  className="text-xs text-red-400 hover:text-red-300 px-2 py-1 rounded border border-red-900/50 hover:border-red-500/50"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function UsersTab() {
  const { data: users = [], isLoading } = useQuery({
    queryKey: ["admin-users"],
    queryFn: () => api.get<User[]>("/api/admin/users"),
  });

  return (
    <div>
      <h2 className="text-xl font-bold text-white mb-6">All Users</h2>
      {isLoading ? <p className="text-gray-400">Loading...</p> : (
        <div className="space-y-2">
          {users.map((user) => (
            <div key={user.id} className="flex items-center gap-3 bg-gray-900 rounded-xl p-4 border border-gray-800">
              <div className="w-10 h-10 rounded-full bg-yellow-500/20 flex items-center justify-center text-yellow-400 font-bold flex-shrink-0">
                {(user.name || user.email).charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-white text-sm">{user.name || "Unknown"}</div>
                <div className="text-gray-400 text-xs">{user.email}</div>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full ${user.role === "admin" ? "bg-yellow-500/20 text-yellow-400" : "bg-gray-700 text-gray-400"}`}>
                {user.role}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
