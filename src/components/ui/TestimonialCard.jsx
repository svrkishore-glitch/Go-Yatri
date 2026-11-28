import { Star } from "lucide-react";

export default function TestimonialCard({ name, location, review, rating }) {
  return (
    <div className="flex-shrink-0 w-80 md:w-96 bg-white rounded-2xl p-6 border border-gray-100 hover:border-primary/20 hover:shadow-lg transition-all duration-300">
      {/* Stars */}
      <div className="flex gap-0.5 mb-3">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            size={16}
            className={
              i < rating
                ? "fill-amber-400 text-amber-400"
                : "fill-gray-200 text-gray-200"
            }
          />
        ))}
      </div>

      {/* Review */}
      <p className="text-gray-600 text-sm leading-relaxed mb-4 line-clamp-4">
        &ldquo;{review}&rdquo;
      </p>

      {/* User */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
          <span className="text-primary font-bold text-sm">
            {name.charAt(0)}
          </span>
        </div>
        <div>
          <p className="font-semibold text-gray-800 text-sm">{name}</p>
          <p className="text-gray-400 text-xs">{location}</p>
        </div>
      </div>
    </div>
  );
}
