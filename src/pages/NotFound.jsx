import { useNavigate } from "react-router-dom";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-24 h-24 bg-[#FF6B1A]/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <span className="text-5xl font-extrabold text-[#FF6B1A]">404</span>
        </div>
        <h1 className="text-2xl font-extrabold text-[#1A2E5A] mb-2">Page Not Found</h1>
        <p className="text-sm text-gray-500 mb-6">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <button
          onClick={() => navigate("/")}
          className="px-8 py-3 bg-gradient-to-r from-[#FF6B1A] to-[#E55A0A] text-white font-bold text-sm rounded-xl shadow-md shadow-orange-500/25 hover:shadow-lg hover:-translate-y-0.5 transition-all"
        >
          Back to Home
        </button>
      </div>
    </div>
  );
}
