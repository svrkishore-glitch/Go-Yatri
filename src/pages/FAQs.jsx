import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Search, ChevronDown, ChevronUp, Headset, 
  HelpCircle, Ticket, CreditCard, Ban, User, Tag, 
  ArrowRight
} from "lucide-react";
import EmptyState from "../components/common/EmptyState";

const CATEGORIES = [
  { id: "all", label: "All Topics", icon: HelpCircle },
  { id: "booking", label: "Booking", icon: Ticket },
  { id: "payment", label: "Payments", icon: CreditCard },
  { id: "cancellation", label: "Cancellation", icon: Ban },
  { id: "account", label: "Account", icon: User },
  { id: "offers", label: "Offers", icon: Tag },
];

const FAQS_DB = [
  { 
    id: 1, 
    cat: "booking", 
    q: "How do I book a bus ticket on GoYatri?", 
    a: "Go to the Home page, select 'Bus', enter your origin, destination and date. Browse available buses, choose your preferred seat, fill in passenger details, and complete the secure payment process." 
  },
  { 
    id: 2, 
    cat: "payment", 
    q: "What payment methods are accepted?", 
    a: "We accept UPI (GPay, PhonePe, Paytm), Credit/Debit Cards (Visa, Mastercard, RuPay), Net Banking, and digital wallets. All transactions are 256-bit SSL encrypted for maximum security." 
  },
  { 
    id: 3, 
    cat: "cancellation", 
    q: "How can I cancel my confirmed booking?", 
    a: "Go to 'My Bookings', select the specific trip you wish to cancel, and click the 'Cancel Booking' button. Your refund will be calculated automatically based on the operator's cancellation policy." 
  },
  { 
    id: 4, 
    cat: "cancellation", 
    q: "Will I get a full refund if I cancel?", 
    a: "Refund amounts depend on how early you cancel. Typically: 24+ hours before departure yields a 75% refund. 12–24 hours yields 50%. Less than 12 hours yields no refund. Please check the exact policy on your ticket." 
  },
  { 
    id: 5, 
    cat: "booking", 
    q: "Where do I find my e-ticket?", 
    a: "Your e-ticket is emailed to your registered address and sent via SMS/WhatsApp immediately after booking. You can also download it anytime from the 'My Bookings' section in your account." 
  },
  { 
    id: 6, 
    cat: "booking", 
    q: "Can I change my travel date or time?", 
    a: "Rescheduling depends entirely on the specific travel operator. Some operators allow modifications with a rescheduling fee, while others require you to cancel and rebook. Check your ticket details for options." 
  },
  { 
    id: 7, 
    cat: "account", 
    q: "How do I update my profile details?", 
    a: "Navigate to the 'Settings' page from your user menu and select 'Edit Profile'. You can update your phone number, email address, and saved payment methods there." 
  },
  { 
    id: 8, 
    cat: "offers", 
    q: "How do I apply a promo code?", 
    a: "During the checkout process, look for the 'Offers & Discounts' section. You can tap an available coupon to instantly apply it, or manually type your promo code into the input box." 
  },
];

export default function FAQs() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedFaq, setExpandedFaq] = useState(null);

  // Core Filtering Logic
  const filteredFaqs = useMemo(() => {
    let result = FAQS_DB;
    
    // 1. Filter by category
    if (activeTab !== "all") {
      result = result.filter(f => f.cat === activeTab);
    }
    
    // 2. Filter by search text
    if (searchQuery.trim() !== "") {
      const query = searchQuery.toLowerCase();
      result = result.filter(f => 
        f.q.toLowerCase().includes(query) || 
        f.a.toLowerCase().includes(query)
      );
    }
    
    return result;
  }, [activeTab, searchQuery]);

  // Grouping for Structured Display
  const groupedFaqs = useMemo(() => {
    if (searchQuery) return { "Search Results": filteredFaqs }; // Don't group if searching
    if (activeTab !== "all") return { [CATEGORIES.find(c => c.id === activeTab)?.label]: filteredFaqs };
    
    // If 'All' is selected, group them by category label
    const groups = {};
    filteredFaqs.forEach(faq => {
      const catLabel = CATEGORIES.find(c => c.id === faq.cat)?.label || "Other";
      if (!groups[catLabel]) groups[catLabel] = [];
      groups[catLabel].push(faq);
    });
    return groups;
  }, [filteredFaqs, activeTab, searchQuery]);

  const handleToggle = (id) => {
    setExpandedFaq(prev => (prev === id ? null : id));
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      
      {/* 1. HEADER & SEARCH ZONE */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-20 shadow-sm md:shadow-none">
        <div className="max-w-4xl mx-auto px-4 md:px-8 py-6 md:py-8 text-center md:text-left">
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900">Knowledge Base</h1>
              <p className="text-sm md:text-base text-gray-500 mt-1">Find quick answers to your questions</p>
            </div>

            {/* Huge Search Bar */}
            <div className="w-full md:max-w-md relative">
              <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setExpandedFaq(null); // reset accordion on search
                }}
                placeholder="Search your question..."
                className="w-full h-14 pl-12 pr-4 text-base text-gray-900 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all placeholder:text-gray-400 font-medium shadow-sm"
              />
            </div>
          </div>

          {/* 2. CATEGORY TABS */}
          <div className="flex gap-2 md:gap-4 overflow-x-auto scrollbar-hide mt-8 border-b-2 border-transparent">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const isActive = activeTab === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => {
                    setActiveTab(cat.id);
                    setSearchQuery(""); // Clear search on tab switch
                    setExpandedFaq(null);
                  }}
                  className={`relative shrink-0 flex items-center gap-2 px-4 py-3 text-sm font-bold transition-colors ${
                    isActive ? "text-primary" : "text-gray-500 hover:text-gray-800"
                  }`}
                >
                  <Icon size={16} />
                  {cat.label}
                  {isActive && (
                    <div className="absolute bottom-[-2px] left-0 right-0 h-1 bg-primary rounded-t-full shadow-[0_-2px_10px_rgba(255,107,26,0.3)]" />
                  )}
                </button>
              );
            })}
          </div>

        </div>
      </div>

      {/* 3. MAIN CONTENT (FAQ LIST) */}
      <div className="max-w-4xl mx-auto px-4 md:px-8 py-8 md:py-10 pb-24 md:pb-12 space-y-10">
        
        {filteredFaqs.length === 0 ? (
          <EmptyState 
            icon={Search} 
            title="No results found" 
            message={`We couldn't find any answers for "${searchQuery}". Please try different keywords or browse the categories.`} 
          />
        ) : (
          Object.entries(groupedFaqs).map(([groupName, questions]) => (
            <div key={groupName} className="space-y-4">
              {/* Group Header */}
              {groupName !== "Search Results" && activeTab === "all" && !searchQuery && (
                <h2 className="text-lg font-extrabold text-gray-900 pl-2">{groupName}</h2>
              )}

              {/* Accordion List */}
              <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden divide-y divide-gray-50">
                {questions.map((faq) => {
                  const isOpen = expandedFaq === faq.id;
                  return (
                    <div key={faq.id} className="transition-colors hover:bg-gray-50/50">
                      <button
                        onClick={() => handleToggle(faq.id)}
                        className="w-full flex items-start justify-between gap-6 p-5 md:p-6 text-left group"
                      >
                        <span className={`text-sm md:text-base font-bold transition-colors ${
                          isOpen ? 'text-primary' : 'text-gray-800 group-hover:text-gray-900'
                        }`}>
                          {faq.q}
                        </span>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${
                          isOpen ? 'bg-primary/10 text-primary' : 'bg-gray-50 text-gray-400 group-hover:bg-gray-100 group-hover:text-gray-600'
                        }`}>
                          {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                        </div>
                      </button>
                      
                      {/* Answer Body with smooth expansion simulation */}
                      {isOpen && (
                        <div className="px-5 md:px-6 pb-6 pt-1">
                          <p className="text-sm md:text-base text-gray-600 leading-relaxed pr-8">
                            {faq.a}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}

        {/* 4. "STILL NEED HELP" SECTION */}
        <div className="mt-12 bg-gradient-to-br from-indigo-50 to-blue-50 rounded-3xl border border-blue-100 p-6 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
          <div className="flex items-center gap-5 md:gap-6 text-center md:text-left flex-col md:flex-row">
            <div className="w-16 h-16 rounded-2xl bg-white shadow-md flex items-center justify-center shrink-0">
              <Headset size={32} className="text-blue-600" />
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-gray-900 mb-1">Didn't find your answer?</h3>
              <p className="text-sm text-gray-600 max-w-sm">
                Our support team is available 24/7 to resolve your issues immediately.
              </p>
            </div>
          </div>
          <button 
            onClick={() => navigate('/support')}
            className="w-full md:w-auto px-8 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2"
          >
            Contact Support <ArrowRight size={18} />
          </button>
        </div>

      </div>
    </div>
  );
}
