import { Star, Users, ThumbsUp, Smartphone, ShieldCheck } from "lucide-react";

const ratingBars = [
  { stars: 5, percentage: 78 },
  { stars: 4, percentage: 14 },
  { stars: 3, percentage: 5 },
  { stars: 2, percentage: 2 },
  { stars: 1, percentage: 1 },
];

const stats = [
  { icon: Users, value: "25K+", label: "Happy Customers" },
  { icon: ThumbsUp, value: "98%", label: "Recommend Us" },
  { icon: Smartphone, value: "4.6", label: "App Rating" },
  { icon: ShieldCheck, value: "100%", label: "Secure Payments" },
];

export default function ReviewsSummary() {
  return (
    <section className="py-12 md:py-16 bg-surface-dark">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="bg-white rounded-2xl p-6 md:p-10 border border-gray-100 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-[280px_1fr_1fr] gap-8 md:gap-12">
            {/* Overall Rating */}
            <div className="text-center md:text-left">
              <div className="text-6xl font-extrabold text-secondary">4.6</div>
              <div className="flex justify-center md:justify-start gap-0.5 mt-2 mb-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={18}
                    className={
                      i < 4
                        ? "fill-amber-400 text-amber-400"
                        : i === 4
                        ? "fill-amber-400/50 text-amber-400/50"
                        : "fill-gray-200 text-gray-200"
                    }
                  />
                ))}
              </div>
              <p className="text-gray-500 text-sm">Based on 25,000+ reviews</p>
            </div>

            {/* Rating Bars */}
            <div className="space-y-2.5">
              {ratingBars.map((bar) => (
                <div key={bar.stars} className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-gray-600 w-4 text-right">
                    {bar.stars}
                  </span>
                  <Star size={14} className="fill-amber-400 text-amber-400 shrink-0" />
                  <div className="flex-1 h-2.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-primary to-primary-light rounded-full transition-all duration-700"
                      style={{ width: `${bar.percentage}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium text-gray-400 w-10 text-right">
                    {bar.percentage}%
                  </span>
                </div>
              ))}
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-4">
              {stats.map((stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className="text-center p-4 rounded-xl bg-surface"
                  >
                    <Icon
                      size={22}
                      className="mx-auto mb-2 text-primary"
                    />
                    <div className="text-xl font-extrabold text-secondary">
                      {stat.value}
                    </div>
                    <p className="text-gray-500 text-[11px] mt-0.5">
                      {stat.label}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
