import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ChevronRight, HelpCircle } from "lucide-react";

export default function LegalLayout({ title, lastUpdated, sections, children }) {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState("");

  // Smooth scroll to section
  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      const yOffset = -100; // Account for sticky header
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
      setActiveSection(id);
    }
  };

  // Intersection Observer for highlighting active section on scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: "-20% 0px -80% 0px" } // Trigger when element hits top 20% of screen
    );

    sections.forEach((section) => {
      const el = document.getElementById(section.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [sections]);

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      
      {/* HEADER */}
      <div className="bg-gradient-to-r from-primary to-primary-dark text-white sticky top-0 z-40 shadow-md">
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 md:h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => navigate(-1)}
              className="w-10 h-10 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 transition-colors"
            >
              <ArrowLeft size={20} />
            </button>
            <h1 className="text-xl md:text-2xl font-extrabold tracking-tight">{title}</h1>
          </div>
          <span className="hidden md:inline text-sm font-medium text-white/80 bg-white/10 px-3 py-1.5 rounded-full">
            Last Updated: {lastUpdated}
          </span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 md:py-12 flex flex-col lg:flex-row gap-8 lg:gap-12 items-start">
        
        {/* SIDEBAR NAVIGATION (Desktop Only) */}
        <div className="hidden lg:block w-72 shrink-0 sticky top-32">
          <div className="bg-white rounded-3xl border border-gray-100 shadow-[0_2px_20px_rgba(0,0,0,0.04)] p-6">
            <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Contents</h3>
            <nav className="space-y-1 relative">
              {/* Active Indicator Line */}
              <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-gray-100 rounded-full" />
              
              {sections.map((section) => (
                <button
                  key={section.id}
                  onClick={() => scrollToSection(section.id)}
                  className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center justify-between group relative z-10 ${
                    activeSection === section.id 
                      ? "text-primary bg-primary/5" 
                      : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
                  }`}
                >
                  {section.label}
                  {activeSection === section.id && (
                    <ChevronRight size={16} className="text-primary" />
                  )}
                  {/* Left border active highlight */}
                  {activeSection === section.id && (
                    <div className="absolute left-0 top-1.5 bottom-1.5 w-1 bg-primary rounded-r-full" />
                  )}
                </button>
              ))}
            </nav>
          </div>

          {/* Need Help CTA */}
          <div className="mt-6 bg-gradient-to-br from-indigo-50 to-blue-50 rounded-3xl border border-blue-100 p-6 flex items-start gap-4 shadow-sm">
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shrink-0 shadow-sm">
              <HelpCircle size={20} className="text-blue-600" />
            </div>
            <div>
              <h4 className="text-sm font-extrabold text-gray-900 mb-1">Need Clarification?</h4>
              <p className="text-xs text-gray-600 mb-3">Our legal support team is here to help.</p>
              <button 
                onClick={() => navigate('/support')}
                className="text-xs font-bold text-blue-600 hover:text-blue-700 hover:underline"
              >
                Contact Support &rarr;
              </button>
            </div>
          </div>
        </div>

        {/* MAIN CONTENT AREA */}
        <div className="flex-1 w-full bg-white rounded-3xl border border-gray-100 shadow-[0_2px_20px_rgba(0,0,0,0.04)] p-6 md:p-10 lg:p-12 prose prose-sm md:prose-base prose-slate max-w-none">
          {/* Mobile Updated Date */}
          <div className="md:hidden mb-6 inline-block bg-gray-100 text-gray-600 text-xs font-bold px-3 py-1.5 rounded-md">
            Updated: {lastUpdated}
          </div>
          
          <div className="legal-content">
            {children}
          </div>
          
          {/* Mobile Need Help CTA (Hidden on Desktop) */}
          <div className="lg:hidden mt-12 pt-8 border-t border-gray-100 flex items-center justify-between bg-blue-50/50 p-5 rounded-2xl border border-blue-100">
            <div className="flex items-center gap-3">
              <HelpCircle size={24} className="text-blue-600" />
              <div>
                <h4 className="text-sm font-extrabold text-gray-900">Have questions?</h4>
                <p className="text-xs text-gray-600">Reach out to our support team.</p>
              </div>
            </div>
            <button 
              onClick={() => navigate('/support')}
              className="px-5 py-2.5 bg-blue-600 text-white text-xs font-bold rounded-xl shadow-md"
            >
              Support
            </button>
          </div>
        </div>
      </div>

      {/* Global Style Injection for Legal Typography */}
      <style>{`
        .legal-content h2 {
          color: #0f172a;
          font-weight: 800;
          font-size: 1.5rem;
          margin-top: 2.5rem;
          margin-bottom: 1rem;
          scroll-margin-top: 100px;
        }
        .legal-content h2:first-child {
          margin-top: 0;
        }
        .legal-content p {
          color: #475569;
          line-height: 1.75;
          margin-bottom: 1.25rem;
        }
        .legal-content ul {
          margin-top: 0.5rem;
          margin-bottom: 1.5rem;
          padding-left: 1.5rem;
        }
        .legal-content li {
          color: #475569;
          margin-bottom: 0.5rem;
          line-height: 1.6;
        }
        .legal-content li::marker {
          color: #cbd5e1;
        }
        .legal-content strong {
          color: #1e293b;
          font-weight: 700;
        }
      `}</style>
    </div>
  );
}
