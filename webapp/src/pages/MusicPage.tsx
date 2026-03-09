import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import { Track } from "@/types";
import { Layout } from "@/components/Layout";

export default function MusicPage() {
  const { data: tracks = [], isLoading } = useQuery({
    queryKey: ["tracks"],
    queryFn: () => api.get<Track[]>("/api/tracks"),
  });

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="mb-10">
          <h1 className="text-4xl font-black text-white mb-2">Music <span className="text-yellow-400">🎵</span></h1>
          <p className="text-gray-400">Discover the best African music</p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="bg-gray-900 rounded-xl overflow-hidden animate-pulse">
                <div className="aspect-square bg-gray-800" />
                <div className="p-3 space-y-2">
                  <div className="h-3 bg-gray-800 rounded w-3/4" />
                  <div className="h-3 bg-gray-800 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : tracks.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🎵</div>
            <p className="text-gray-400 text-lg">No tracks yet. Check back soon!</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {tracks.map((track) => (
              <Link key={track.id} to={`/music/${track.id}`} className="group bg-gray-900 rounded-xl overflow-hidden hover:bg-gray-800 transition-all hover:scale-[1.02] border border-gray-800 hover:border-yellow-500/40">
                <div className="aspect-square bg-gradient-to-br from-yellow-500/20 to-orange-600/20 relative">
                  {track.coverUrl ? (
                    <img src={track.coverUrl} alt={track.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-5xl">🎵</div>
                  )}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <div className="w-12 h-12 bg-yellow-400 rounded-full flex items-center justify-center text-black text-xl">▶</div>
                  </div>
                </div>
                <div className="p-3">
                  <div className="font-semibold text-white truncate text-sm">{track.title}</div>
                  <div className="text-gray-400 text-xs truncate">{track.artist}</div>
                  {track.genre ? <div className="text-yellow-600 text-xs mt-0.5">{track.genre}</div> : null}
                  <div className="text-gray-600 text-xs mt-1">{track.plays.toLocaleString()} plays</div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
