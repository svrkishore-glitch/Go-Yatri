import { ArrowRight, Briefcase, GraduationCap, Users, HeartPulse, Rocket, Coffee, Zap, ChevronRight, Globe2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

const perks = [
  {
    title: "Remote First",
    description: "Work from anywhere in the world. We care about what you deliver, not where you sit.",
    icon: <Globe2 size={24} className="text-blue-500" />,
    color: "bg-blue-50 border-blue-100",
  },
  {
    title: "Health & Wellness",
    description: "Comprehensive health coverage for you and your dependents, plus wellness stipends.",
    icon: <HeartPulse size={24} className="text-rose-500" />,
    color: "bg-rose-50 border-rose-100",
  },
  {
    title: "Continuous Growth",
    description: "Generous learning budget for courses, conferences, and books to fuel your career.",
    icon: <GraduationCap size={24} className="text-emerald-500" />,
    color: "bg-emerald-50 border-emerald-100",
  },
  {
    title: "Impactful Work",
    description: "Build systems that handle millions of travelers and redefine the entire travel ecosystem.",
    icon: <Rocket size={24} className="text-amber-500" />,
    color: "bg-amber-50 border-amber-100",
  },
];

const openPositions = [
  {
    id: 1,
    title: "Senior Full Stack Engineer",
    department: "Engineering",
    location: "Remote (India)",
    type: "Full-time",
  },
  {
    id: 2,
    title: "Product Designer (UI/UX)",
    department: "Design",
    location: "Remote (Global)",
    type: "Full-time",
  },
  {
    id: 3,
    title: "Performance Marketing Manager",
    department: "Marketing",
    location: "Mumbai, India",
    type: "Full-time",
  },
  {
    id: 4,
    title: "Customer Success Lead",
    department: "Support",
    location: "Bengaluru, India",
    type: "Full-time",
  },
  {
    id: 5,
    title: "Data Scientist - Pricing Algorithms",
    department: "Data",
    location: "Remote (India)",
    type: "Full-time",
  },
];

export default function Careers() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-surface font-sans selection:bg-primary/20 pb-20">
      {/* Hero Section */}
      <section className="relative pt-24 pb-32 overflow-hidden bg-[#0F172A]">
        {/* Abstract Background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-gradient-to-br from-primary/30 to-purple-600/20 blur-[120px] rounded-full translate-x-1/3 -translate-y-1/3 mix-blend-screen" />
          <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-gradient-to-tr from-blue-600/20 to-emerald-500/20 blur-[100px] rounded-full -translate-x-1/4 translate-y-1/4 mix-blend-screen" />
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 md:px-6 text-center z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 backdrop-blur-xl border border-white/10 text-white text-xs font-bold tracking-wider uppercase mb-8 shadow-2xl">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            Join Our Mission
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold text-white tracking-tight mb-6 leading-tight">
            Build the Future of <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-400">Travel Technology</span>
          </h1>
          
          <p className="text-lg md:text-xl text-gray-300 max-w-2xl mx-auto mb-10 leading-relaxed font-medium">
            We are looking for passionate problem solvers to help us redefine how millions of people explore the world. Come do the best work of your life.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button 
              onClick={() => {
                document.getElementById('open-positions').scrollIntoView({ behavior: 'smooth' });
              }}
              className="group relative inline-flex items-center gap-2 px-8 py-4 bg-white text-[#0F172A] font-bold rounded-2xl shadow-[0_0_40px_rgba(255,255,255,0.1)] hover:shadow-[0_0_60px_rgba(255,255,255,0.2)] hover:-translate-y-1 transition-all duration-300"
            >
              View Open Roles
              <ArrowRight size={18} className="group-hover:translate-y-1 group-hover:rotate-90 transition-transform" />
            </button>
          </div>
        </div>
      </section>

      {/* Perks Section */}
      <section className="py-20 max-w-7xl mx-auto px-4 md:px-6">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-extrabold text-[#0F172A] mb-4">Life at GoYatri</h2>
          <p className="text-gray-500 text-lg">
            We believe that a great culture stems from empowering people with trust, flexibility, and the right resources.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {perks.map((perk, i) => (
            <div key={i} className="bg-white rounded-3xl p-8 shadow-[0_2px_20px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] border border-gray-100 hover:-translate-y-2 transition-all duration-300 group">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 border shadow-sm ${perk.color} group-hover:scale-110 transition-transform duration-300`}>
                {perk.icon}
              </div>
              <h3 className="text-xl font-bold text-[#0F172A] mb-3">{perk.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{perk.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Culture Image / Banner Section */}
      <section className="py-10 max-w-7xl mx-auto px-4 md:px-6">
        <div className="relative rounded-[3rem] overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/90 via-[#0F172A]/40 to-transparent z-10" />
          <img 
            src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=2070&auto=format&fit=crop" 
            alt="Office Culture" 
            className="w-full h-[400px] md:h-[500px] object-cover group-hover:scale-105 transition-transform duration-700"
          />
          <div className="absolute bottom-0 left-0 w-full p-8 md:p-12 z-20">
            <div className="max-w-2xl">
              <h3 className="text-3xl md:text-4xl font-extrabold text-white mb-4">A Culture of Ownership.</h3>
              <p className="text-white/80 text-lg">
                At GoYatri, there is no micromanagement. We hire brilliant people and give them the autonomy to solve complex, high-impact problems. Your code will ship to millions.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Open Positions Section */}
      <section id="open-positions" className="py-20 max-w-4xl mx-auto px-4 md:px-6">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-3xl font-extrabold text-[#0F172A] mb-2">Open Positions</h2>
            <p className="text-gray-500">Find your next big challenge.</p>
          </div>
          <div className="hidden sm:flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-xl text-sm font-semibold text-gray-600">
            <Briefcase size={16} /> {openPositions.length} Roles
          </div>
        </div>

        <div className="space-y-4">
          {openPositions.map((job) => (
            <div 
              key={job.id} 
              className="group flex flex-col md:flex-row md:items-center justify-between p-6 bg-white border border-gray-200 rounded-3xl hover:border-primary/50 hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] transition-all cursor-pointer"
            >
              <div className="mb-4 md:mb-0">
                <h3 className="text-xl font-bold text-[#0F172A] mb-2 group-hover:text-primary transition-colors">{job.title}</h3>
                <div className="flex flex-wrap items-center gap-3 text-sm font-medium text-gray-500">
                  <span className="px-3 py-1 bg-gray-100 rounded-lg text-gray-700">{job.department}</span>
                  <span className="flex items-center gap-1.5"><Globe2 size={14} />{job.location}</span>
                  <span className="flex items-center gap-1.5"><Coffee size={14} />{job.type}</span>
                </div>
              </div>
              <button className="flex items-center justify-center w-12 h-12 rounded-full bg-gray-50 text-gray-400 group-hover:bg-primary group-hover:text-white transition-colors shrink-0">
                <ChevronRight size={20} />
              </button>
            </div>
          ))}
        </div>

        {/* General Application */}
        <div className="mt-12 p-8 bg-gradient-to-br from-[#1A2E5A] to-primary-dark rounded-[2.5rem] text-center text-white shadow-xl relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
          <div className="relative z-10">
            <h3 className="text-2xl font-bold mb-3">Don't see a fit?</h3>
            <p className="text-white/80 mb-6 max-w-lg mx-auto">
              We are always on the lookout for exceptional talent. Send us your resume and tell us how you can make a difference.
            </p>
            <button className="px-8 py-3 bg-white text-[#1A2E5A] font-bold rounded-xl hover:scale-105 transition-transform shadow-lg shadow-white/10">
              Submit General Application
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
