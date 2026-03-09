import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import { NewsPost } from "@/types";
import { Layout } from "@/components/Layout";

export default function NewsPage() {
  const { data: posts = [], isLoading } = useQuery({
    queryKey: ["news"],
    queryFn: () => api.get<NewsPost[]>("/api/news"),
  });

  return (
    <Layout>
      <div className="max-w-5xl mx-auto px-4 py-10">
        <div className="mb-10">
          <h1 className="text-4xl font-black text-white mb-2">News <span className="text-yellow-400">📰</span></h1>
          <p className="text-gray-400">Latest African music & entertainment news</p>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="bg-gray-900 rounded-xl p-4 animate-pulse flex gap-4">
                <div className="w-24 h-24 bg-gray-800 rounded-lg flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-800 rounded w-3/4" />
                  <div className="h-3 bg-gray-800 rounded w-full" />
                  <div className="h-3 bg-gray-800 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">📰</div>
            <p className="text-gray-400 text-lg">No news yet. Check back soon!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <Link key={post.id} to={`/news/${post.id}`} className="flex gap-4 bg-gray-900 rounded-xl p-4 hover:bg-gray-800 transition-all border border-gray-800 hover:border-yellow-500/40">
                {post.imageUrl ? (
                  <img src={post.imageUrl} alt={post.title} className="w-24 h-24 rounded-lg object-cover flex-shrink-0" />
                ) : null}
                <div className="min-w-0">
                  <span className="text-xs font-medium px-2 py-0.5 rounded bg-yellow-500/20 text-yellow-400 uppercase">{post.category}</span>
                  <div className="font-bold text-white text-base mt-1 line-clamp-2">{post.title}</div>
                  {post.excerpt ? <div className="text-gray-400 text-sm mt-1 line-clamp-2">{post.excerpt}</div> : null}
                  <div className="text-gray-600 text-xs mt-2">{new Date(post.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
