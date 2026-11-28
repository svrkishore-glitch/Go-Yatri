import { ArrowRight, Globe2, ShieldCheck, Zap, Users, HeartHandshake, Award, Compass, Ticket, MapPin } from "lucide-react";
import { useNavigate } from "react-router-dom";

const stats = [
  { label: "Happy Travelers", value: "2M+", icon: <Users className="text-primary" size={24} /> },
  { label: "Daily Trips", value: "10K+", icon: <Compass className="text-emerald-500" size={24} /> },
  { label: "Cities Covered", value: "500+", icon: <MapPin className="text-blue-500" size={24} /> },
  { label: "Tickets Booked", value: "5M+", icon: <Ticket className="text-purple-500" size={24} /> },
];

const features = [
  {
    title: "Lightning Fast Booking",
    description: "Experience the fastest checkout process in the industry with our state-of-the-art booking engine.",
    icon: <Zap size={28} className="text-amber-500" />,
    color: "bg-amber-50 border-amber-100",
  },
  {
    title: "Bank-Grade Security",
    description: "Your data and payments are protected by 256-bit encryption, ensuring absolute peace of mind.",
    icon: <ShieldCheck size={28} className="text-emerald-500" />,
    color: "bg-emerald-50 border-emerald-100",
  },
  {
    title: "Global Standards",
    description: "We bring international travel standards to your fingertips, ensuring premium quality every time.",
    icon: <Globe2 size={28} className="text-blue-500" />,
    color: "bg-blue-50 border-blue-100",
  },
  {
    title: "Customer First",
    description: "Our dedicated 24/7 support team goes above and beyond to ensure your journey is flawless.",
    icon: <HeartHandshake size={28} className="text-rose-500" />,
    color: "bg-rose-50 border-rose-100",
  },
];

export default function AboutUs() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-surface font-sans selection:bg-primary/20">
      {/* Hero Section */}
      <section className="relative pt-24 pb-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#0F172A] via-[#1E1B4B] to-primary/90" />
        
        {/* Animated Background Elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] rounded-full bg-primary/20 blur-[120px] mix-blend-screen" />
          <div className="absolute top-[20%] -right-[10%] w-[30%] h-[50%] rounded-full bg-blue-500/20 blur-[120px] mix-blend-screen" />
          <div className="absolute bottom-[-10%] left-[20%] w-[50%] h-[40%] rounded-full bg-emerald-500/10 blur-[100px] mix-blend-screen" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 md:px-6 text-center z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 backdrop-blur-xl border border-white/10 text-white text-xs font-bold tracking-wider uppercase mb-8 shadow-2xl">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            Our Story
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold text-white tracking-tight mb-6 leading-tight">
            Journey Beyond <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-amber-300 to-yellow-400">Boundaries</span>
          </h1>
          
          <p className="text-lg md:text-xl text-gray-300 max-w-2xl mx-auto mb-10 leading-relaxed font-medium">
            GoYatri is India's most trusted, premium platform for discovering, booking, and experiencing seamless travel across buses, trains, and flights.
          </p>
          
          <button 
            onClick={() => navigate('/')}
            className="group relative inline-flex items-center gap-2 px-8 py-4 bg-white text-[#0F172A] font-bold rounded-2xl shadow-[0_0_40px_rgba(255,255,255,0.1)] hover:shadow-[0_0_60px_rgba(255,255,255,0.2)] hover:-translate-y-1 transition-all duration-300"
          >
            Start Exploring
            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </section>

      {/* Stats Section (Overlapping Hero) */}
      <section className="relative z-20 max-w-7xl mx-auto px-4 md:px-6 -mt-16 mb-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {stats.map((stat, i) => (
            <div key={i} className="bg-white/80 backdrop-blur-xl border border-white/40 p-6 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-300 flex flex-col items-center text-center group">
              <div className="w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                {stat.icon}
              </div>
              <h3 className="text-3xl md:text-4xl font-extrabold text-[#0F172A] mb-1">{stat.value}</h3>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-16 md:py-24 max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex flex-col lg:flex-row items-center gap-16">
          <div className="flex-1 space-y-8">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-sm font-bold">
              <Award size={16} /> Our Mission
            </div>
            <h2 className="text-3xl md:text-5xl font-extrabold text-[#0F172A] leading-tight">
              Democratizing <span className="text-primary">Premium Travel</span> for Everyone.
            </h2>
            <p className="text-gray-600 text-lg leading-relaxed">
              Founded in 2024, GoYatri emerged from a simple vision: booking a ticket should be as delightful as the journey itself. We noticed the friction, the hidden fees, and the outdated interfaces plauging the travel industry, and we decided to build something better.
            </p>
            <p className="text-gray-600 text-lg leading-relaxed">
              Today, we connect thousands of operators with millions of travelers, providing a unified, transparent, and aesthetically unparalleled platform. We don't just sell tickets; we engineer flawless travel experiences.
            </p>
            <div className="flex items-center gap-4 pt-4">
              <div className="flex -space-x-4">
                {[1, 2, 3, 4].map((i) => (
                  <img key={i} src={`https://i.pravatar.cc/100?img=${i + 10}`} alt="User" className="w-12 h-12 rounded-full border-4 border-white shadow-sm" />
                ))}
              </div>
              <div className="text-sm font-bold text-[#0F172A]">
                Backed by top investors <br/>
                <span className="text-gray-500 font-medium text-xs">And loved by travelers nationwide</span>
              </div>
            </div>
          </div>
          
          <div className="flex-1 relative">
            <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-blue-500/20 rounded-[3rem] blur-3xl transform rotate-3" />
            <img 
              src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=2071&auto=format&fit=crop" 
              alt="Team" 
              className="relative w-full aspect-square object-cover rounded-[3rem] shadow-2xl border-8 border-white"
            />
            
            {/* Floating Badge */}
            <div className="absolute -bottom-8 -left-8 bg-white p-6 rounded-3xl shadow-xl border border-gray-100 flex items-center gap-4 animate-bounce" style={{ animationDuration: '3s' }}>
              <div className="w-14 h-14 rounded-2xl bg-emerald-100 flex items-center justify-center">
                <ShieldCheck size={28} className="text-emerald-600" />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-500">ISO 27001</p>
                <p className="text-lg font-extrabold text-[#0F172A]">Certified Secure</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values / Features */}
      <section className="py-20 md:py-32 bg-white relative">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent" />
        
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="text-center max-w-3xl mx-auto mb-16 md:mb-24">
            <h2 className="text-3xl md:text-5xl font-extrabold text-[#0F172A] mb-6">Why Choose GoYatri?</h2>
            <p className="text-lg text-gray-500">
              We've meticulously crafted every pixel and process to ensure your travel booking experience is nothing short of extraordinary.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
            {features.map((feature, i) => (
              <div key={i} className="group flex gap-6 p-8 rounded-[2.5rem] bg-gray-50/50 border border-gray-100 hover:bg-white hover:shadow-[0_20px_40px_rgb(0,0,0,0.06)] hover:border-gray-200 transition-all duration-500">
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 border shadow-sm ${feature.color} group-hover:scale-110 transition-transform duration-500`}>
                  {feature.icon}
                </div>
                <div>
                  <h3 className="text-xl font-extrabold text-[#0F172A] mb-3">{feature.title}</h3>
                  <p className="text-gray-500 leading-relaxed">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-primary" />
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-white/10 rounded-full blur-[100px]" />
        
        <div className="relative max-w-4xl mx-auto px-4 md:px-6 text-center z-10">
          <h2 className="text-4xl md:text-6xl font-extrabold text-white mb-6 leading-tight">
            Ready to Begin Your Next Adventure?
          </h2>
          <p className="text-xl text-white/80 mb-10 max-w-2xl mx-auto">
            Join millions of travelers who trust GoYatri for their journeys. Download the app or start booking right now.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button 
              onClick={() => navigate('/')}
              className="w-full sm:w-auto px-8 py-4 bg-white text-primary font-extrabold rounded-2xl shadow-xl hover:scale-105 transition-transform"
            >
              Book a Ticket
            </button>
            <button 
              onClick={() => navigate('/signup')}
              className="w-full sm:w-auto px-8 py-4 bg-primary-dark/50 text-white border border-white/20 font-extrabold rounded-2xl hover:bg-primary-dark transition-colors"
            >
              Create Free Account
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
