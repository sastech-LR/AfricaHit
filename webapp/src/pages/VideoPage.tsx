import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "react-router-dom";
import { api } from "@/lib/api";
import { Video } from "@/types";
import { Layout } from "@/components/Layout";

export default function VideoPage() {
  const { id } = useParams<{ id: string }>();
  const { data: video, isLoading, error } = useQuery({
    queryKey: ["video", id],
    queryFn: () => api.get<Video>(`/api/videos/${id}`),
    enabled: !!id,
  });

  if (isLoading) return (
    <Layout>
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin" />
      </div>
    </Layout>
  );

  if (error || !video) return (
    <Layout>
      <div className="text-center py-20 px-4">
        <div className="text-5xl mb-4">😞</div>
        <p className="text-white text-xl mb-2">Video not found</p>
        <Link to="/videos" className="text-yellow-400 hover:underline">← Back to Videos</Link>
      </div>
    </Layout>
  );

  return (
    <Layout>
      <div className="max-w-5xl mx-auto px-4 py-10">
        <Link to="/videos" className="text-yellow-400 hover:underline text-sm mb-6 block">← Back to Videos</Link>
        <div className="bg-gray-900 rounded-2xl overflow-hidden border border-gray-800">
          <div className="aspect-video bg-black">
            <video
              controls
              className="w-full h-full"
              src={video.videoUrl}
              poster={video.thumbnailUrl}
            >
              Your browser does not support the video element.
            </video>
          </div>
          <div className="p-6">
            <h1 className="text-2xl font-black text-white mb-1">{video.title}</h1>
            <p className="text-yellow-400 text-lg mb-2">{video.artist}</p>
            {video.genre ? <span className="inline-block bg-yellow-500/20 text-yellow-400 text-xs px-3 py-1 rounded-full mb-3">{video.genre}</span> : null}
            <div className="text-gray-500 text-sm">{video.views.toLocaleString()} views</div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
