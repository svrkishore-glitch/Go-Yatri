import TestimonialCard from "../ui/TestimonialCard";

const testimonials = [
  {
    name: "Priya Sharma",
    location: "Delhi",
    rating: 5,
    review:
      "Booked my bus to Manali in seconds! The interface is super clean and the prices were the best I found anywhere. Highly recommend GoYatri!",
  },
  {
    name: "Rahul Verma",
    location: "Mumbai",
    rating: 4,
    review:
      "Great experience with train booking. The seat selection was smooth and I got instant confirmation. Will definitely use again for my next trip.",
  },
  {
    name: "Ananya Patel",
    location: "Bangalore",
    rating: 5,
    review:
      "Amazing offers and easy cancellation policy! I've been using GoYatri for 6 months and it has never disappointed me. Best travel app in India.",
  },
    {
    name: "Priya Sharma",
    location: "Delhi",
    rating: 5,
    review:
      "Booked my bus to Manali in seconds! The interface is super clean and the prices were the best I found anywhere. Highly recommend GoYatri!",
  },
  {
    name: "Rahul Verma",
    location: "Mumbai",
    rating: 4,
    review:
      "Great experience with train booking. The seat selection was smooth and I got instant confirmation. Will definitely use again for my next trip.",
  },
  {
    name: "Ananya Patel",
    location: "Bangalore",
    rating: 5,
    review:
      "Amazing offers and easy cancellation policy! I've been using GoYatri for 6 months and it has never disappointed me. Best travel app in India.",
  },
];

export default function Testimonials() {
  return (
    <section className="py-12 md:py-16 max-w-7xl mx-auto px-4 md:px-6">
      {/* Header */}
      <div className="mb-8 md:mb-10">
        <h2 className="text-2xl md:text-3xl font-extrabold text-secondary">
          What Travellers Say
        </h2>
        <p className="text-gray-500 text-sm mt-1">
          Real reviews from real travellers
        </p>
      </div>

      {/* Horizontal Scroll */}
      <div className="flex gap-4 md:gap-5 overflow-x-auto scrollbar-hide pb-2">
        {testimonials.map((t, i) => (
          <TestimonialCard key={`${t.name}-${i}`} {...t} />
        ))}
      </div>
    </section>
  );
}
