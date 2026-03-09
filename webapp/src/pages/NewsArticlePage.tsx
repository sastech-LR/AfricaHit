import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "react-router-dom";
import { api } from "@/lib/api";
import { NewsPost } from "@/types";
import { Layout } from "@/components/Layout";

export default function NewsArticlePage() {
  const { id } = useParams<{ id: string }>();
  const { data: post, isLoading, error } = useQuery({
    queryKey: ["news", id],
    queryFn: () => api.get<NewsPost>(`/api/news/${id}`),
    enabled: !!id,
  });

  if (isLoading) return (
    <Layout>
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin" />
      </div>
    </Layout>
  );

  if (error || !post) return (
    <Layout>
      <div className="text-center py-20 px-4">
        <p className="text-white text-xl mb-2">Article not found</p>
        <Link to="/news" className="text-yellow-400 hover:underline">← Back to News</Link>
      </div>
    </Layout>
  );

  return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 py-10">
        <Link to="/news" className="text-yellow-400 hover:underline text-sm mb-6 block">← Back to News</Link>
        {post.imageUrl ? (
          <img src={post.imageUrl} alt={post.title} className="w-full rounded-2xl object-cover max-h-80 mb-8" />
        ) : null}
        <span className="text-xs font-medium px-3 py-1 rounded-full bg-yellow-500/20 text-yellow-400 uppercase">{post.category}</span>
        <h1 className="text-3xl font-black text-white mt-4 mb-2">{post.title}</h1>
        <div className="text-gray-500 text-sm mb-8">{new Date(post.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</div>
        <div className="prose prose-invert max-w-none text-gray-300 leading-relaxed whitespace-pre-wrap">{post.content}</div>
      </div>
    </Layout>
  );
}
