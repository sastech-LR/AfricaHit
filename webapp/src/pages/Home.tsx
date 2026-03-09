import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import { Track, Video, NewsPost } from "@/types";
import { Layout } from "@/components/Layout";

function TrackCard({ track }: { track: Track }) {
  return (
    <Link to={`/music/${track.id}`} className="group bg-gray-900 rounded-xl overflow-hidden hover:bg-gray-800 transition-all hover:scale-[1.02] border border-gray-800 hover:border-yellow-500/40">
      <div className="aspect-square bg-gradient-to-br from-yellow-500/20 to-orange-600/20 relative overflow-hidden">
        {track.coverUrl ? (
          <img src={track.coverUrl} alt={track.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl">🎵</div>
        )}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <div className="w-14 h-14 bg-yellow-400 rounded-full flex items-center justify-center text-black text-2xl">▶</div>
        </div>
      </div>
      <div className="p-3">
        <div className="font-semibold text-white truncate text-sm">{track.title}</div>
        <div className="text-gray-400 text-xs truncate">{track.artist}</div>
        <div className="text-gray-600 text-xs mt-1">{track.plays.toLocaleString()} plays</div>
      </div>
    </Link>
  );
}

function VideoCard({ video }: { video: Video }) {
  return (
    <Link to={`/videos/${video.id}`} className="group bg-gray-900 rounded-xl overflow-hidden hover:bg-gray-800 transition-all hover:scale-[1.02] border border-gray-800 hover:border-yellow-500/40">
      <div className="aspect-video bg-gradient-to-br from-purple-500/20 to-pink-600/20 relative overflow-hidden">
        {video.thumbnailUrl ? (
          <img src={video.thumbnailUrl} alt={video.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl">🎬</div>
        )}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <div className="w-14 h-14 bg-yellow-400 rounded-full flex items-center justify-center text-black text-2xl">▶</div>
        </div>
      </div>
      <div className="p-3">
        <div className="font-semibold text-white truncate text-sm">{video.title}</div>
        <div className="text-gray-400 text-xs truncate">{video.artist}</div>
        <div className="text-gray-600 text-xs mt-1">{video.views.toLocaleString()} views</div>
      </div>
    </Link>
  );
}

function NewsCard({ post }: { post: NewsPost }) {
  return (
    <Link to={`/news/${post.id}`} className="group flex gap-4 bg-gray-900 rounded-xl p-4 hover:bg-gray-800 transition-all border border-gray-800 hover:border-yellow-500/40">
      {post.imageUrl ? (
        <img src={post.imageUrl} alt={post.title} className="w-20 h-20 rounded-lg object-cover flex-shrink-0" />
      ) : null}
      <div className="min-w-0">
        <span className="text-xs font-medium px-2 py-0.5 rounded bg-yellow-500/20 text-yellow-400 uppercase">{post.category}</span>
        <div className="font-semibold text-white text-sm mt-1 line-clamp-2">{post.title}</div>
        {post.excerpt ? <div className="text-gray-400 text-xs mt-1 line-clamp-2">{post.excerpt}</div> : null}
      </div>
    </Link>
  );
}

export default function Home() {
  const { data: featuredTracks = [] } = useQuery({
    queryKey: ["tracks", "featured"],
    queryFn: () => api.get<Track[]>("/api/tracks/featured"),
  });

  const { data: featuredVideos = [] } = useQuery({
    queryKey: ["videos", "featured"],
    queryFn: () => api.get<Video[]>("/api/videos/featured"),
  });

  const { data: featuredNews = [] } = useQuery({
    queryKey: ["news", "featured"],
    queryFn: () => api.get<NewsPost[]>("/api/news/featured"),
  });

  const hasContent = featuredTracks.length > 0 || featuredVideos.length > 0 || featuredNews.length > 0;

  return (
    <Layout>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-black via-gray-950 to-black min-h-[80vh] flex items-center">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-yellow-500/10 via-transparent to-transparent" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-orange-600/10 via-transparent to-transparent" />
        <div className="relative max-w-7xl mx-auto px-4 py-20 text-center">
          <div className="inline-flex items-center gap-2 bg-yellow-500/10 border border-yellow-500/30 rounded-full px-4 py-1.5 text-yellow-400 text-sm font-medium mb-8">
            <span>🇱🇷</span> Built in Liberia by SASTech
          </div>
          <h1 className="text-5xl md:text-7xl font-black leading-tight mb-6">
            <span className="text-yellow-400">Africa</span><span className="text-white">Hit</span>
            <br />
            <span className="text-2xl md:text-4xl font-bold text-gray-300">The Sound of Africa</span>
          </h1>
          <p className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto mb-10">
            Discover, stream, and experience the best African music, videos, and entertainment news — all in one place.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/music" className="px-8 py-4 bg-yellow-400 text-black font-bold rounded-full hover:bg-yellow-300 transition-colors text-lg">
              Explore Music
            </Link>
            <Link to="/videos" className="px-8 py-4 border-2 border-yellow-400/50 text-yellow-400 font-bold rounded-full hover:bg-yellow-400/10 transition-colors text-lg">
              Watch Videos
            </Link>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-12 space-y-16">
        {/* Featured Music */}
        {featuredTracks.length > 0 ? (
          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-black text-white">Featured Tracks <span className="text-yellow-400">🎵</span></h2>
              <Link to="/music" className="text-yellow-400 text-sm hover:underline">View All →</Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {featuredTracks.map((track) => <TrackCard key={track.id} track={track} />)}
            </div>
          </section>
        ) : null}

        {/* Featured Videos */}
        {featuredVideos.length > 0 ? (
          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-black text-white">Featured Videos <span className="text-yellow-400">🎬</span></h2>
              <Link to="/videos" className="text-yellow-400 text-sm hover:underline">View All →</Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {featuredVideos.map((video) => <VideoCard key={video.id} video={video} />)}
            </div>
          </section>
        ) : null}

        {/* News */}
        {featuredNews.length > 0 ? (
          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-black text-white">Latest News <span className="text-yellow-400">📰</span></h2>
              <Link to="/news" className="text-yellow-400 text-sm hover:underline">View All →</Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {featuredNews.map((post) => <NewsCard key={post.id} post={post} />)}
            </div>
          </section>
        ) : null}

        {/* Empty state */}
        {!hasContent ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🎵</div>
            <h2 className="text-2xl font-bold text-white mb-2">Content Coming Soon</h2>
            <p className="text-gray-400">The admin is setting up amazing content. Check back soon!</p>
          </div>
        ) : null}
      </div>
    </Layout>
  );
}
