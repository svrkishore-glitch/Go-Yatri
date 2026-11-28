import { Link } from "react-router-dom";
import { Send } from "lucide-react";

const footerLinks = {
  Company: [
    { name: "About Us", href: "/about" },
    { name: "Careers", href: "/careers" },
    { name: "Blog", href: "/blog" },
    { name: "Press", href: "/press" },
  ],
  Support: [
    { name: "Help Center", href: "/support" },
    { name: "Contact Us", href: "/support" },
    { name: "FAQs", href: "/faqs" },
    { name: "Terms & Conditions", href: "/terms" },
  ],
  Booking: [
    { name: "Bus Tickets", href: "/" },
    { name: "Train Tickets", href: "/" },
    { name: "Flight Tickets", href: "/" },
    
  ],
};

export default function Footer() {
  return (
    <footer className="hidden md:block bg-secondary text-white">
      <div className="max-w-7xl mx-auto px-6 py-14">
        <div className="grid grid-cols-5 gap-10">
          {/* Brand */}
          <div className="col-span-2 pr-8">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <img src="https://res.cloudinary.com/dacpvmktd/image/upload/v1778392881/GoYatri_ltzrmc.png" alt="GoYatri" className="h-9 object-contain" />
              <span className="text-xl font-extrabold">
                <span className="text-primary">Go</span>
                <span className="text-white">Yatri</span>
              </span>
            </Link>
            <p className="text-white/60 text-sm leading-relaxed mb-6 max-w-xs">
              India&apos;s trusted travel partner. Book bus, train, and flight
              tickets at the best prices with 24/7 support.
            </p>

            {/* Newsletter */}
            <div>
              <p className="text-sm font-semibold mb-2">Stay Updated</p>
              <div className="flex">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="flex-1 px-4 py-2.5 bg-white/10 border border-white/10 rounded-l-xl text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-primary"
                />
                <button className="px-4 bg-gradient-to-r from-primary to-primary-dark rounded-r-xl hover:opacity-90 transition-opacity">
                  <Send size={16} />
                </button>
              </div>
            </div>
          </div>

          {/* Link Columns */}
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h3 className="font-bold text-sm mb-4">{title}</h3>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.name}>
                    <Link
                      to={link.href}
                      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                      className="text-white/60 text-sm hover:text-primary transition-colors"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col md:flex-row items-center justify-between gap-2">
          <p className="text-white/40 text-xs">
            © {new Date().getFullYear()} GoYatri. All rights reserved.
          </p>
          <div className="flex gap-6">
            <Link
              to="/privacy"
              className="text-white/40 text-xs hover:text-white/70 transition-colors"
            >
              Privacy Policy
            </Link>
            <Link
              to="/terms"
              className="text-white/40 text-xs hover:text-white/70 transition-colors"
            >
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
