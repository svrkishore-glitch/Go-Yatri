import FeatureCard from "../ui/FeatureCard";
import {
  BadgeDollarSign,
  ShieldCheck,
  Headphones,
  RefreshCw,
  Users,
} from "lucide-react";

const features = [
  {
    icon: BadgeDollarSign,
    title: "Best Prices",
    description: "We guarantee the lowest fares on every route.",
  },
  {
    icon: ShieldCheck,
    title: "Safe & Secure",
    description: "Your data and payments are always protected.",
  },
  {
    icon: Headphones,
    title: "24/7 Support",
    description: "Round-the-clock assistance for all your queries.",
  },
  {
    icon: RefreshCw,
    title: "Easy Cancellation",
    description: "Hassle-free cancellation with instant refunds.",
  },
  {
    icon: Users,
    title: "Trusted by Millions",
    description: "Millions of happy travellers across India.",
  },
];

export default function WhyGoYatri() {
  return (
    <section className="py-12 md:py-16 bg-surface-dark">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        {/* Header */}
        <div className="text-center mb-10 md:mb-12">
          <h2 className="text-2xl md:text-3xl font-extrabold text-secondary">
            Why GoYatri?
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            Your journey, our responsibility
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {features.map((feature) => (
            <FeatureCard key={feature.title} {...feature} />
          ))}
        </div>
      </div>
    </section>
  );
}
