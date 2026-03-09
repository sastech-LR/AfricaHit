import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import { Video } from "@/types";
import { Layout } from "@/components/Layout";

export default function VideosPage() {
  const { data: videos = [], isLoading } = useQuery({
    queryKey: ["videos"],
    queryFn: () => api.get<Video[]>("/api/videos"),
  });

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="mb-10">
          <h1 className="text-4xl font-black text-white mb-2">Videos <span className="text-yellow-400">🎬</span></h1>
          <p className="text-gray-400">Watch the latest African music videos</p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-gray-900 rounded-xl overflow-hidden animate-pulse">
                <div className="aspect-video bg-gray-800" />
                <div className="p-3 space-y-2">
                  <div className="h-3 bg-gray-800 rounded w-3/4" />
                  <div className="h-3 bg-gray-800 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : videos.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🎬</div>
            <p className="text-gray-400 text-lg">No videos yet. Check back soon!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {videos.map((video) => (
              <Link key={video.id} to={`/videos/${video.id}`} className="group bg-gray-900 rounded-xl overflow-hidden hover:bg-gray-800 transition-all border border-gray-800 hover:border-yellow-500/40">
                <div className="aspect-video bg-gradient-to-br from-purple-500/20 to-pink-600/20 relative">
                  {video.thumbnailUrl ? (
                    <img src={video.thumbnailUrl} alt={video.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-5xl">🎬</div>
                  )}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <div className="w-12 h-12 bg-yellow-400 rounded-full flex items-center justify-center text-black text-xl">▶</div>
                  </div>
                </div>
                <div className="p-3">
                  <div className="font-semibold text-white truncate text-sm">{video.title}</div>
                  <div className="text-gray-400 text-xs truncate">{video.artist}</div>
                  {video.genre ? <div className="text-yellow-600 text-xs mt-0.5">{video.genre}</div> : null}
                  <div className="text-gray-600 text-xs mt-1">{video.views.toLocaleString()} views</div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
