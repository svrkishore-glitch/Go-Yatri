import { ArrowRight, Download, Newspaper, ExternalLink, Mail, Phone } from "lucide-react";
import { useNavigate } from "react-router-dom";

const pressReleases = [
  {
    id: 1,
    date: "May 02, 2026",
    title: "GoYatri Secures $50M Series B Funding to Expand Global Operations",
    publisher: "TechCrunch",
    type: "Funding",
    excerpt: "The premium travel booking platform announces its latest funding round led by Sequoia Capital, aiming to aggressively expand its AI-driven infrastructure across Southeast Asia."
  },
  {
    id: 2,
    date: "April 15, 2026",
    title: "How GoYatri is Democratizing Premium Travel in India",
    publisher: "Forbes India",
    type: "Feature",
    excerpt: "An exclusive interview with the founders on their mission to eliminate hidden fees and bring transparency to the fragmented Indian travel ecosystem."
  },
  {
    id: 3,
    date: "March 28, 2026",
    title: "GoYatri Launches Industry-First Unified Multi-Modal Booking Engine",
    publisher: "The Economic Times",
    type: "Product Release",
    excerpt: "Travelers can now seamlessly combine buses, trains, and flights in a single itinerary with guaranteed connections."
  },
  {
    id: 4,
    date: "February 10, 2026",
    title: "Top 10 Fastest Growing Startups to Watch in 2026",
    publisher: "Startup Digest",
    type: "Mention",
    excerpt: "GoYatri makes the top of the list for its explosive year-over-year growth and unprecedented customer retention rates."
  }
];

const brandAssets = [
  { name: "GoYatri Logo Pack", type: "ZIP", size: "12 MB", icon: <Download size={20} /> },
  { name: "Brand Guidelines", type: "PDF", size: "4.5 MB", icon: <Download size={20} /> },
  { name: "Executive Headshots", type: "ZIP", size: "28 MB", icon: <Download size={20} /> },
  { name: "Product Screenshots", type: "ZIP", size: "45 MB", icon: <Download size={20} /> },
];

export default function Press() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-surface font-sans selection:bg-primary/20 pb-20">
      
      {/* Hero Section */}
      <section className="relative pt-24 pb-32 overflow-hidden bg-white">
        <div className="absolute inset-0 bg-gradient-to-b from-gray-50 to-white pointer-events-none" />
        
        {/* Subtle Grid Background */}
        <div 
          className="absolute inset-0 opacity-[0.03] pointer-events-none" 
          style={{ backgroundImage: 'linear-gradient(#0F172A 1px, transparent 1px), linear-gradient(90deg, #0F172A 1px, transparent 1px)', backgroundSize: '40px 40px' }}
        />

        <div className="relative max-w-7xl mx-auto px-4 md:px-6 z-10">
          <div className="flex flex-col md:flex-row gap-12 items-center">
            <div className="flex-1">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-100 text-gray-600 text-sm font-bold mb-6">
                <Newspaper size={16} /> Press & Media
              </div>
              <h1 className="text-5xl md:text-7xl font-extrabold text-[#0F172A] tracking-tight mb-6 leading-tight">
                GoYatri in the <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-orange-400">Headlines</span>
              </h1>
              <p className="text-lg md:text-xl text-gray-500 max-w-xl leading-relaxed mb-8">
                Explore the latest news, announcements, and media resources about how we are revolutionizing the travel industry.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <button 
                  onClick={() => {
                    document.getElementById('media-kit').scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-8 py-4 bg-[#0F172A] text-white font-bold rounded-2xl shadow-xl shadow-black/10 hover:-translate-y-1 hover:shadow-2xl transition-all duration-300"
                >
                  Download Media Kit
                </button>
                <button 
                  onClick={() => {
                    document.getElementById('press-contact').scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-8 py-4 bg-white text-[#0F172A] border border-gray-200 font-bold rounded-2xl hover:bg-gray-50 hover:border-gray-300 transition-colors"
                >
                  Press Inquiries
                </button>
              </div>
            </div>
            
            <div className="flex-1 relative w-full">
              <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 to-blue-500/10 rounded-[3rem] blur-3xl transform -rotate-3" />
              <img 
                src="https://images.unsplash.com/photo-1557804506-669a67965ba0?q=80&w=1974&auto=format&fit=crop" 
                alt="Media & Press" 
                className="relative w-full aspect-[4/3] object-cover rounded-[2rem] shadow-2xl border-8 border-white"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Latest Press Releases */}
      <section className="py-20 max-w-7xl mx-auto px-4 md:px-6">
        <div className="mb-12 border-b border-gray-200 pb-6 flex items-end justify-between">
          <div>
            <h2 className="text-3xl font-extrabold text-[#0F172A]">Latest News</h2>
            <p className="text-gray-500 mt-2">Official announcements and media coverage.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {pressReleases.map((press) => (
            <div key={press.id} className="group p-8 bg-white border border-gray-100 rounded-3xl shadow-[0_4px_20px_rgb(0,0,0,0.02)] hover:shadow-[0_12px_40px_rgb(0,0,0,0.06)] hover:border-gray-200 transition-all duration-300 cursor-pointer">
              <div className="flex items-center gap-3 mb-6">
                <span className="px-3 py-1 bg-gray-100 rounded-lg text-xs font-bold text-gray-600">
                  {press.type}
                </span>
                <span className="text-sm font-medium text-gray-400">{press.date}</span>
                <span className="ml-auto text-sm font-bold text-primary">{press.publisher}</span>
              </div>
              
              <h3 className="text-2xl font-bold text-[#0F172A] mb-4 leading-snug group-hover:text-primary transition-colors">
                {press.title}
              </h3>
              
              <p className="text-gray-500 leading-relaxed mb-6">
                {press.excerpt}
              </p>
              
              <div className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A] group-hover:text-primary transition-colors">
                Read Full Article <ExternalLink size={16} />
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-12 text-center">
          <button className="px-6 py-3 bg-white border border-gray-200 rounded-xl text-gray-600 font-bold hover:bg-gray-50 transition-colors">
            Load More Articles
          </button>
        </div>
      </section>

      {/* Media Kit Section */}
      <section id="media-kit" className="py-20 bg-gray-50 border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="flex flex-col md:flex-row items-start gap-12">
            <div className="md:w-1/3">
              <h2 className="text-3xl font-extrabold text-[#0F172A] mb-4">Media Kit</h2>
              <p className="text-gray-500 mb-6">
                High-resolution brand assets, logos, product screenshots, and executive headshots for press use.
              </p>
              <p className="text-sm text-gray-400">
                Please review our Brand Guidelines before using these assets. Do not alter the logos or colors.
              </p>
            </div>
            
            <div className="md:w-2/3 w-full grid grid-cols-1 sm:grid-cols-2 gap-4">
              {brandAssets.map((asset, index) => (
                <button 
                  key={index}
                  className="flex items-center justify-between p-5 bg-white border border-gray-200 rounded-2xl hover:border-primary/50 hover:shadow-md transition-all group text-left"
                >
                  <div>
                    <p className="font-bold text-[#0F172A] group-hover:text-primary transition-colors">{asset.name}</p>
                    <p className="text-xs font-medium text-gray-400 mt-1">{asset.type} • {asset.size}</p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                    {asset.icon}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Press Contact */}
      <section id="press-contact" className="py-24 max-w-4xl mx-auto px-4 md:px-6 text-center">
        <h2 className="text-3xl md:text-4xl font-extrabold text-[#0F172A] mb-6">Press & Media Inquiries</h2>
        <p className="text-lg text-gray-500 mb-10 max-w-2xl mx-auto">
          If you are a member of the media and would like to speak with someone at GoYatri, please contact our PR team.
        </p>
        
        <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
          <a href="mailto:press@goyatri.com" className="flex items-center gap-3 px-8 py-4 bg-white border border-gray-200 rounded-2xl shadow-sm hover:border-primary/50 hover:shadow-md transition-all w-full sm:w-auto justify-center group">
            <Mail className="text-gray-400 group-hover:text-primary transition-colors" />
            <span className="font-bold text-[#0F172A]">press@goyatri.com</span>
          </a>
          <a href="tel:+918000000000" className="flex items-center gap-3 px-8 py-4 bg-white border border-gray-200 rounded-2xl shadow-sm hover:border-primary/50 hover:shadow-md transition-all w-full sm:w-auto justify-center group">
            <Phone className="text-gray-400 group-hover:text-primary transition-colors" />
            <span className="font-bold text-[#0F172A]">+91 800 000 0000</span>
          </a>
        </div>
      </section>

    </div>
  );
}
