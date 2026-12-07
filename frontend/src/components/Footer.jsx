import { Link } from 'react-router-dom';
import { Recycle, Mail, Phone, MapPin, Facebook, Twitter, Instagram, Linkedin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-forest-950 text-beige-100 border-t border-forest-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-leaf-400 text-forest-950 flex items-center justify-center">
                <Recycle className="w-5 h-5" />
              </div>
              <span className="text-xl font-extrabold text-white font-display">GreenLoop</span>
            </div>
            <p className="mt-4 text-sm text-leaf-200/80 leading-relaxed">
              Connecting households, verified scrap collectors, and recycling companies in one transparent circular economy marketplace.
            </p>
            <div className="mt-5 flex items-center gap-3">
              {[
                { Icon: Facebook, label: 'Facebook', href: '#contact' },
                { Icon: Twitter, label: 'Twitter', href: '#contact' },
                { Icon: Instagram, label: 'Instagram', href: '#contact' },
                { Icon: Linkedin, label: 'LinkedIn', href: '#contact' },
              ].map(({ Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-9 h-9 rounded-xl bg-forest-900 hover:bg-forest-700 text-leaf-200 flex items-center justify-center transition-colors"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-leaf-200">Quick Links</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-beige-200/80">
              <li><a href="/#home" className="hover:text-white transition-colors">Home</a></li>
              <li><a href="/#about" className="hover:text-white transition-colors">About Us</a></li>
              <li><a href="/#how-it-works" className="hover:text-white transition-colors">How It Works</a></li>
              <li><a href="/#materials" className="hover:text-white transition-colors">Recyclable Materials</a></li>
              <li><Link to="/register" className="hover:text-white transition-colors">Join Marketplace</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-leaf-200">Marketplace Roles</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-beige-200/80">
              <li><Link to="/register?role=household" className="hover:text-white transition-colors">Households</Link></li>
              <li><Link to="/register?role=collector" className="hover:text-white transition-colors">Scrap Collectors</Link></li>
              <li><Link to="/register?role=recycler" className="hover:text-white transition-colors">Recycling Companies</Link></li>
              <li><Link to="/login" className="hover:text-white transition-colors">Member Login</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-leaf-200">Contact Us</h4>
            <ul className="mt-4 space-y-3 text-sm text-beige-200/85">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-leaf-400 shrink-0 mt-0.5" />
                <span>100 Eco Plaza, Sustainability District, Green City</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-leaf-400 shrink-0" />
                <span>+1 (555) 234-8910</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-leaf-400 shrink-0" />
                <span>support@greenloop.eco</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-forest-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-leaf-200/70">
          <p>&copy; {new Date().getFullYear()} GreenLoop Waste Recycling Marketplace. All rights reserved.</p>
          <p>Waste Less. Live Greener.</p>
        </div>
      </div>
    </footer>
  );
}
