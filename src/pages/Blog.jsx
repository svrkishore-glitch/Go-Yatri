import { useState } from "react";
import { ArrowRight, Calendar, Clock, ChevronRight, Search, Mail } from "lucide-react";
import { useNavigate } from "react-router-dom";

const categories = ["All", "Travel Guides", "Company News", "Tech", "Engineering", "Travel Tips"];

const featuredPost = {
  id: "featured",
  title: "The Future of Travel: How AI is Reshaping Your Journey",
  excerpt: "From personalized itineraries to real-time dynamic pricing, discover how artificial intelligence is quietly working behind the scenes to make your next trip seamless.",
  category: "Tech",
  date: "May 10, 2026",
  readTime: "8 min read",
  author: { name: "Arjun Mehta", avatar: "https://i.pravatar.cc/100?img=11" },
  image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072&auto=format&fit=crop"
};

const posts = [
  {
    id: 1,
    title: "10 Hidden Gems in the Himalayas You Must Visit",
    excerpt: "Escape the crowds and discover the pristine, untouched beauty of these hidden Himalayan valleys and villages.",
    category: "Travel Guides",
    date: "May 08, 2026",
    readTime: "5 min read",
    author: { name: "Priya Sharma", avatar: "https://i.pravatar.cc/100?img=5" },
    image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=2070&auto=format&fit=crop"
  },
  {
    id: 2,
    title: "Introducing Seamless Multi-Modal Bookings",
    excerpt: "We're excited to announce our new feature allowing you to book bus, train, and flight connections in a single click.",
    category: "Company News",
    date: "May 05, 2026",
    readTime: "3 min read",
    author: { name: "GoYatri Team", avatar: "https://res.cloudinary.com/dacpvmktd/image/upload/v1778392881/GoYatri_ltzrmc.png" },
    image: "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?q=80&w=2074&auto=format&fit=crop"
  },
  {
    id: 3,
    title: "How We Scaled Our Booking Engine to 10k RPS",
    excerpt: "A deep dive into our engineering architecture, microservices transition, and how we handle festive season traffic surges.",
    category: "Engineering",
    date: "May 01, 2026",
    readTime: "12 min read",
    author: { name: "Rohan Desai", avatar: "https://i.pravatar.cc/100?img=68" },
    image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=2070&auto=format&fit=crop"
  },
  {
    id: 4,
    title: "The Ultimate Guide to Packing Light for Long Trips",
    excerpt: "Master the art of minimal packing. Everything you need to know to survive a month abroad with just a carry-on.",
    category: "Travel Tips",
    date: "April 28, 2026",
    readTime: "6 min read",
    author: { name: "Anita Kumar", avatar: "https://i.pravatar.cc/100?img=47" },
    image: "https://images.unsplash.com/photo-1553531384-cc64ac80f931?q=80&w=2070&auto=format&fit=crop"
  },
  {
    id: 5,
    title: "South India's Best Kept Architectural Secrets",
    excerpt: "Explore ancient temples, colonial marvels, and intricate stepwells that rarely make it to standard tourist itineraries.",
    category: "Travel Guides",
    date: "April 20, 2026",
    readTime: "7 min read",
    author: { name: "Priya Sharma", avatar: "https://i.pravatar.cc/100?img=5" },
    image: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?q=80&w=1932&auto=format&fit=crop"
  },
  {
    id: 6,
    title: "Navigating Train Delays Like a Pro",
    excerpt: "What to do, who to contact, and how to get refunded when your train is significantly delayed.",
    category: "Travel Tips",
    date: "April 15, 2026",
    readTime: "4 min read",
    author: { name: "Vikram Singh", avatar: "https://i.pravatar.cc/100?img=13" },
    image: "https://images.unsplash.com/photo-1474487548417-781cb71495f3?q=80&w=2084&auto=format&fit=crop"
  }
];

export default function Blog() {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState("All");
  
  const filteredPosts = activeCategory === "All" 
    ? posts 
    : posts.filter(post => post.category === activeCategory);

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans selection:bg-primary/20 pb-20">
      
      {/* Blog Header */}
      <section className="bg-white border-b border-gray-100 pt-10 pb-8">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h1 className="text-4xl md:text-5xl font-extrabold text-[#0F172A] mb-3 tracking-tight">GoYatri <span className="text-primary">Blog</span></h1>
              <p className="text-gray-500 text-lg max-w-xl">Insights, travel stories, engineering deep-dives, and platform updates directly from our team.</p>
            </div>
            <div className="relative">
              <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search articles..." 
                className="w-full md:w-72 pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm font-medium"
              />
            </div>
          </div>
          
          {/* Categories */}
          <div className="flex overflow-x-auto hide-scrollbar gap-2 mt-8 pb-2">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`px-5 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all duration-300 ${
                  activeCategory === category 
                  ? 'bg-[#0F172A] text-white shadow-md' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Post (Only show on 'All' category) */}
      {activeCategory === "All" && (
        <section className="max-w-7xl mx-auto px-4 md:px-6 py-12">
          <div className="group relative rounded-[2rem] overflow-hidden bg-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] transition-all duration-500 cursor-pointer flex flex-col lg:flex-row min-h-[450px]">
            <div className="w-full lg:w-3/5 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent z-10 lg:hidden" />
              <img 
                src={featuredPost.image} 
                alt={featuredPost.title}
                className="w-full h-full object-cover min-h-[300px] group-hover:scale-105 transition-transform duration-700"
              />
            </div>
            <div className="w-full lg:w-2/5 p-8 md:p-12 flex flex-col justify-center relative bg-white z-20 -mt-10 lg:mt-0 rounded-t-[2rem] lg:rounded-t-none">
              <div className="inline-flex items-center px-3 py-1 rounded-md bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider mb-6 w-max">
                Featured • {featuredPost.category}
              </div>
              <h2 className="text-3xl md:text-4xl font-extrabold text-[#0F172A] mb-4 leading-tight group-hover:text-primary transition-colors">
                {featuredPost.title}
              </h2>
              <p className="text-gray-500 text-lg leading-relaxed mb-8">
                {featuredPost.excerpt}
              </p>
              
              <div className="flex items-center justify-between mt-auto">
                <div className="flex items-center gap-3">
                  <img src={featuredPost.author.avatar} alt="Author" className="w-10 h-10 rounded-full bg-gray-100" />
                  <div>
                    <p className="text-sm font-bold text-[#0F172A]">{featuredPost.author.name}</p>
                    <div className="flex items-center gap-2 text-xs text-gray-500 font-medium">
                      <span>{featuredPost.date}</span>
                      <span className="w-1 h-1 rounded-full bg-gray-300" />
                      <span>{featuredPost.readTime}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Grid Posts */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredPosts.map((post) => (
            <article key={post.id} className="group flex flex-col bg-white rounded-3xl overflow-hidden shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] hover:-translate-y-1 border border-gray-100 transition-all duration-300 cursor-pointer">
              <div className="relative h-56 overflow-hidden">
                <img 
                  src={post.image} 
                  alt={post.title} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-4 left-4">
                  <span className="px-3 py-1.5 rounded-lg bg-white/90 backdrop-blur text-[#0F172A] text-xs font-bold shadow-sm">
                    {post.category}
                  </span>
                </div>
              </div>
              
              <div className="p-6 flex flex-col flex-1">
                <h3 className="text-xl font-extrabold text-[#0F172A] mb-3 leading-snug group-hover:text-primary transition-colors line-clamp-2">
                  {post.title}
                </h3>
                <p className="text-gray-500 text-sm leading-relaxed mb-6 line-clamp-3">
                  {post.excerpt}
                </p>
                
                <div className="mt-auto pt-5 border-t border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <img src={post.author.avatar} alt="Author" className="w-8 h-8 rounded-full bg-gray-100" />
                    <div>
                      <p className="text-xs font-bold text-[#0F172A]">{post.author.name}</p>
                      <p className="text-[10px] text-gray-500 font-medium">{post.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-xs font-semibold text-gray-400">
                    <Clock size={12} /> {post.readTime}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Newsletter */}
      <section className="max-w-5xl mx-auto px-4 md:px-6 py-20">
        <div className="relative bg-[#0F172A] rounded-[2.5rem] p-10 md:p-16 text-center overflow-hidden">
          {/* Background decorations */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl" />
          
          <div className="relative z-10 max-w-2xl mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur border border-white/20 flex items-center justify-center mx-auto mb-6">
              <Mail size={28} className="text-white" />
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-4">Subscribe to our Newsletter</h2>
            <p className="text-white/70 text-lg mb-8">
              Get the latest travel tips, engineering insights, and exclusive platform offers delivered directly to your inbox.
            </p>
            
            <form className="flex flex-col sm:flex-row gap-3" onSubmit={(e) => e.preventDefault()}>
              <input 
                type="email" 
                placeholder="Enter your email address" 
                required
                className="flex-1 px-6 py-4 bg-white/10 border border-white/20 rounded-2xl text-white placeholder:text-white/40 focus:outline-none focus:border-primary focus:bg-white/15 transition-all font-medium"
              />
              <button 
                type="submit"
                className="px-8 py-4 bg-primary hover:bg-primary-dark text-white font-extrabold rounded-2xl transition-colors shadow-lg shadow-primary/25"
              >
                Subscribe Now
              </button>
            </form>
            <p className="text-white/40 text-xs mt-4">We care about your data. No spam, ever.</p>
          </div>
        </div>
      </section>

    </div>
  );
}
