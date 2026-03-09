import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4 text-center">
      <div>
        <div className="text-8xl mb-6">🎵</div>
        <h1 className="text-4xl font-black text-yellow-400 mb-3">404</h1>
        <p className="text-white text-xl mb-2">Page not found</p>
        <p className="text-gray-400 mb-8">Looks like this page took a detour to Liberia.</p>
        <Link to="/" className="px-6 py-3 bg-yellow-400 text-black font-bold rounded-full hover:bg-yellow-300 transition-colors">
          Back to Home
        </Link>
        <div className="mt-8 text-gray-600 text-xs">
          AfricaHit by SASTech · Liberia 🇱🇷
        </div>
      </div>
    </div>
  );
}
