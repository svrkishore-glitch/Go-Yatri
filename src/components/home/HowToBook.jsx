import {
  Search,
  ListChecks,
  UserPen,
  CreditCard,
  TicketCheck,
  ChevronRight,
} from "lucide-react";

const steps = [
  {
    icon: Search,
    title: "Search",
    description: "Enter your route and travel date to find options.",
  },
  {
    icon: ListChecks,
    title: "Select",
    description: "Compare and choose the best option for you.",
  },
  {
    icon: UserPen,
    title: "Enter Details",
    description: "Fill in passenger information securely.",
  },
  {
    icon: CreditCard,
    title: "Make Payment",
    description: "Pay safely with multiple payment options.",
  },
  {
    icon: TicketCheck,
    title: "Get Ticket",
    description: "Receive your e-ticket instantly on email & app.",
  },
];

export default function HowToBook() {
  return (
    <section className="py-12 md:py-16 max-w-7xl mx-auto px-4 md:px-6">
      {/* Header */}
      <div className="text-center mb-10 md:mb-12">
        <h2 className="text-2xl md:text-3xl font-extrabold text-secondary">
          How to Book
        </h2>
        <p className="text-gray-500 text-sm mt-1">
          Get your tickets in 5 simple steps
        </p>
      </div>

      {/* Steps — Desktop */}
      <div className="hidden md:flex items-start justify-between gap-2">
        {steps.map((step, idx) => {
          const Icon = step.icon;
          return (
            <div key={step.title} className="flex items-start flex-1">
              {/* Step Card */}
              <div className="flex flex-col items-center text-center flex-1">
                <div className="relative mb-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center">
                    <Icon size={26} className="text-primary" />
                  </div>
                  <span className="absolute -top-1.5 -right-1.5 w-6 h-6 bg-primary text-white text-[11px] font-bold rounded-full flex items-center justify-center shadow-md shadow-primary/30">
                    {idx + 1}
                  </span>
                </div>
                <h3 className="font-bold text-gray-800 text-sm mb-1">
                  {step.title}
                </h3>
                <p className="text-gray-500 text-xs leading-relaxed max-w-[140px]">
                  {step.description}
                </p>
              </div>
              {/* Arrow */}
              {idx < steps.length - 1 && (
                <div className="flex items-center pt-6 px-1 text-gray-300">
                  <ChevronRight size={20} />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Steps — Mobile */}
      <div className="flex md:hidden flex-col gap-4">
        {steps.map((step, idx) => {
          const Icon = step.icon;
          return (
            <div
              key={step.title}
              className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-100"
            >
              <div className="relative shrink-0">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Icon size={22} className="text-primary" />
                </div>
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {idx + 1}
                </span>
              </div>
              <div>
                <h3 className="font-bold text-gray-800 text-sm">
                  {step.title}
                </h3>
                <p className="text-gray-500 text-xs leading-relaxed mt-0.5">
                  {step.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
