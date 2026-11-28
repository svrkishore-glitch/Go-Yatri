import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { 
  Search, PhoneCall, MessageCircle, Mail, HelpCircle, 
  Ticket, CreditCard, User, Tag, ChevronDown, ChevronUp, 
  Send, ShieldCheck, Clock
} from "lucide-react";

import EmptyState from "../components/common/EmptyState";

// Mock FAQs
const FAQ_DATA = [
  {
    id: 1,
    question: "How do I cancel my bus or train booking?",
    answer: "You can cancel your booking by going to 'My Bookings', selecting the specific trip, and clicking the 'Cancel Booking' button. Please note that cancellation charges may apply based on the operator's policy."
  },
  {
    id: 2,
    question: "When will I get my refund after cancellation?",
    answer: "Refunds are processed immediately from our end. It typically takes 3-5 business days for the amount to reflect in your original payment method depending on your bank."
  },
  {
    id: 3,
    question: "Can I change the passenger name on my ticket?",
    answer: "No, passenger names cannot be changed once a ticket is confirmed due to security protocols. You will need to cancel the existing ticket and book a new one."
  },
  {
    id: 4,
    question: "How do I apply a promotional offer?",
    answer: "During the checkout process, click on 'Apply Offers'. You can either select an available coupon or manually type your promo code to get the discount."
  }
];

export default function Support() {
  const navigate = useNavigate();
  
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedFaq, setExpandedFaq] = useState(null);
  
  // Ticket Form State
  const [ticketForm, setTicketForm] = useState({ type: "booking", desc: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Filter FAQs based on search
  const filteredFaqs = FAQ_DATA.filter(faq => 
    faq.question.toLowerCase().includes(searchQuery.toLowerCase()) || 
    faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleTicketSubmit = (e) => {
    e.preventDefault();
    if (!ticketForm.desc.trim()) {
      toast.error("Please describe your issue.");
      return;
    }
    
    setIsSubmitting(true);
    // Simulate network delay
    setTimeout(() => {
      setIsSubmitting(false);
      setTicketForm({ type: "booking", desc: "" });
      toast.success("Support ticket raised successfully! Our team will contact you shortly.");
    }, 1200);
  };

  const handleContactAction = (action) => {
    toast(`Opening ${action}...`, { icon: "👋" });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      
      {/* 1. HEADER & SEARCH ZONE */}
      <div className="bg-gradient-to-br from-primary to-primary-dark pt-8 pb-16 md:pt-12 md:pb-20 relative overflow-hidden">
        {/* Background decorative circles */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-white opacity-5" />
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-white opacity-5" />
        
        <div className="max-w-4xl mx-auto px-4 md:px-8 relative z-10 text-center text-white">
          <h1 className="text-3xl md:text-4xl font-extrabold mb-3">Hello, how can we help?</h1>
          <p className="text-sm md:text-base text-primary-50 mb-8 max-w-lg mx-auto">
            Search for solutions, contact our 24/7 support team, or raise a ticket.
          </p>
          
          <div className="max-w-2xl mx-auto relative shadow-2xl">
            <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for 'Cancel Ticket', 'Refunds'..."
              className="w-full h-14 md:h-16 pl-12 pr-4 text-base text-gray-900 bg-white rounded-2xl outline-none focus:ring-4 focus:ring-white/20 transition-all placeholder:text-gray-400 font-medium"
            />
          </div>
        </div>
      </div>

      {/* MAIN CONTENT AREA */}
      <div className="max-w-4xl mx-auto px-4 md:px-8 -mt-8 relative z-20 pb-24 md:pb-12 space-y-8 md:space-y-10">

        {/* 2. QUICK HELP GRID */}
        {searchQuery === "" && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            <QuickHelpCard icon={Ticket} title="Bookings" bg="bg-orange-50" color="text-orange-500" onClick={() => navigate('/faqs')} />
            <QuickHelpCard icon={CreditCard} title="Payments" bg="bg-blue-50" color="text-blue-500" onClick={() => navigate('/faqs')} />
            <QuickHelpCard icon={User} title="Account" bg="bg-purple-50" color="text-purple-500" onClick={() => navigate('/faqs')} />
            <QuickHelpCard icon={Tag} title="Offers" bg="bg-green-50" color="text-green-500" onClick={() => navigate('/faqs')} />
          </div>
        )}

        {/* 3. SEARCH RESULTS / FAQS */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-5 md:p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg md:text-xl font-extrabold text-gray-900">
              {searchQuery ? "Search Results" : "Frequently Asked Questions"}
            </h2>
            {!searchQuery && (
              <button 
                onClick={() => navigate('/faqs')}
                className="text-sm font-bold text-primary hover:text-primary-dark"
              >
                View All
              </button>
            )}
          </div>

          {filteredFaqs.length === 0 ? (
            <EmptyState 
              icon={HelpCircle} 
              title="No exact matches found" 
              message={`We couldn't find any FAQs matching "${searchQuery}". Please try adjusting your search or contact support.`} 
            />
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredFaqs.map((faq) => (
                <div key={faq.id} className="py-4 first:pt-0 last:pb-0">
                  <button
                    onClick={() => setExpandedFaq(expandedFaq === faq.id ? null : faq.id)}
                    className="w-full flex items-start justify-between gap-4 text-left group"
                  >
                    <span className={`text-sm md:text-base font-bold transition-colors ${expandedFaq === faq.id ? 'text-primary' : 'text-gray-800 group-hover:text-gray-900'}`}>
                      {faq.question}
                    </span>
                    <span className="shrink-0 text-gray-400 mt-1">
                      {expandedFaq === faq.id ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </span>
                  </button>
                  {expandedFaq === faq.id && (
                    <p className="mt-3 text-sm text-gray-500 leading-relaxed pr-8">
                      {faq.answer}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 4. TWO-COLUMN LAYOUT (Support Options + Ticket Form) */}
        <div className="grid md:grid-cols-2 gap-6 md:gap-8">
          
          {/* CONTACT OPTIONS */}
          <div className="space-y-4 md:space-y-5">
            <div>
              <h2 className="text-xl font-extrabold text-gray-900">Still need help?</h2>
              <p className="text-sm text-gray-500 mt-1">Our support team is available 24/7</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <ContactCard 
                icon={PhoneCall} 
                title="Call Support" 
                subtitle="1800 123 4567" 
                bg="bg-green-50" color="text-green-600" 
                onClick={() => handleContactAction('Phone Dialer')} 
              />
              <ContactCard 
                icon={MessageCircle} 
                title="Live Chat" 
                subtitle="Replies in 5 mins" 
                bg="bg-blue-50" color="text-blue-600" 
                onClick={() => handleContactAction('Live Chat Interface')} 
              />
              <ContactCard 
                icon={MessageCircle} // Using MessageCircle for WhatsApp fallback
                title="WhatsApp" 
                subtitle="Chat securely" 
                bg="bg-emerald-50" color="text-emerald-600" 
                onClick={() => handleContactAction('WhatsApp')} 
              />
              <ContactCard 
                icon={Mail} 
                title="Email Us" 
                subtitle="support@goyatri.com" 
                bg="bg-orange-50" color="text-orange-500" 
                onClick={() => handleContactAction('Email Client')} 
              />
            </div>

            {/* TRUST SIGNALS */}
            <div className="mt-6 flex flex-col sm:flex-row items-center gap-3 bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
              <div className="flex items-center gap-2">
                <ShieldCheck size={18} className="text-green-500" />
                <span className="text-xs font-bold text-gray-700">100% Secure</span>
              </div>
              <div className="hidden sm:block w-px h-4 bg-gray-200" />
              <div className="flex items-center gap-2">
                <Clock size={18} className="text-blue-500" />
                <span className="text-xs font-bold text-gray-700">24/7 Availability</span>
              </div>
            </div>
          </div>

          {/* RAISE A REQUEST FORM */}
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 md:p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center shrink-0">
                <HelpCircle size={20} className="text-gray-700" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-gray-900">Raise a Request</h2>
                <p className="text-xs text-gray-500">We will respond within 24 hours</p>
              </div>
            </div>

            <form onSubmit={handleTicketSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wide">Issue Type</label>
                <select 
                  value={ticketForm.type}
                  onChange={(e) => setTicketForm({...ticketForm, type: e.target.value})}
                  className="w-full h-12 px-4 text-sm font-semibold text-gray-800 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all cursor-pointer"
                >
                  <option value="booking">Booking / Cancellation</option>
                  <option value="payment">Payment / Refund Issue</option>
                  <option value="account">Account Management</option>
                  <option value="other">Other Issue</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wide">Description</label>
                <textarea 
                  value={ticketForm.desc}
                  onChange={(e) => setTicketForm({...ticketForm, desc: e.target.value})}
                  placeholder="Please describe your issue in detail..."
                  className="w-full h-32 p-4 text-sm text-gray-800 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none"
                />
              </div>

              <button 
                type="submit"
                disabled={isSubmitting}
                className="w-full h-12 flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white font-bold rounded-xl transition-all shadow-md shadow-primary/25 disabled:opacity-70"
              >
                {isSubmitting ? (
                  <span className="animate-pulse">Submitting...</span>
                ) : (
                  <>
                    <Send size={16} /> Submit Ticket
                  </>
                )}
              </button>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
}

/* ── REUSABLE COMPONENTS ── */

function QuickHelpCard({ icon: Icon, title, bg, color, onClick }) {
  return (
    <button 
      onClick={onClick}
      className="bg-white p-4 md:p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:border-gray-200 transition-all flex flex-col items-center justify-center text-center group"
    >
      <div className={`w-12 h-12 rounded-full ${bg} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
        <Icon size={24} className={color} />
      </div>
      <h3 className="text-xs md:text-sm font-bold text-gray-800">{title}</h3>
    </button>
  );
}

function ContactCard({ icon: Icon, title, subtitle, bg, color, onClick }) {
  return (
    <button 
      onClick={onClick}
      className="w-full bg-white p-4 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:border-gray-200 transition-all flex items-center gap-3 text-left group"
    >
      <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform`}>
        <Icon size={20} className={color} />
      </div>
      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-extrabold text-gray-900">{title}</h4>
        <p className="text-xs text-gray-500 truncate mt-0.5">{subtitle}</p>
      </div>
    </button>
  );
}
