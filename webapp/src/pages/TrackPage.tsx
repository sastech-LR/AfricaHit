import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "react-router-dom";
import { api } from "@/lib/api";
import { Track } from "@/types";
import { Layout } from "@/components/Layout";

export default function TrackPage() {
  const { id } = useParams<{ id: string }>();
  const { data: track, isLoading, error } = useQuery({
    queryKey: ["track", id],
    queryFn: () => api.get<Track>(`/api/tracks/${id}`),
    enabled: !!id,
  });

  if (isLoading) return (
    <Layout>
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin" />
      </div>
    </Layout>
  );

  if (error || !track) return (
    <Layout>
      <div className="text-center py-20 px-4">
        <div className="text-5xl mb-4">😞</div>
        <p className="text-white text-xl mb-2">Track not found</p>
        <Link to="/music" className="text-yellow-400 hover:underline">← Back to Music</Link>
      </div>
    </Layout>
  );

  return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 py-10">
        <Link to="/music" className="text-yellow-400 hover:underline text-sm mb-6 block">← Back to Music</Link>
        <div className="bg-gray-900 rounded-2xl overflow-hidden border border-gray-800">
          <div className="aspect-square max-w-xs mx-auto mt-8 rounded-xl overflow-hidden">
            {track.coverUrl ? (
              <img src={track.coverUrl} alt={track.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-yellow-500/20 to-orange-600/20 flex items-center justify-center text-8xl">🎵</div>
            )}
          </div>
          <div className="p-8">
            <h1 className="text-3xl font-black text-white mb-1">{track.title}</h1>
            <p className="text-yellow-400 text-xl mb-2">{track.artist}</p>
            {track.album ? <p className="text-gray-400 text-sm mb-1">Album: {track.album}</p> : null}
            {track.genre ? <span className="inline-block bg-yellow-500/20 text-yellow-400 text-xs px-3 py-1 rounded-full mb-4">{track.genre}</span> : null}
            <div className="text-gray-500 text-sm mb-6">{track.plays.toLocaleString()} plays</div>

            {/* Audio Player */}
            <div className="bg-black rounded-xl p-4">
              <p className="text-gray-400 text-sm mb-3 font-medium">Now Playing</p>
              <audio
                controls
                className="w-full"
                src={track.audioUrl}
                style={{ colorScheme: "dark" }}
              >
                Your browser does not support the audio element.
              </audio>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
