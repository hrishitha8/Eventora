import { Link } from 'react-router-dom';
import { Sparkles, Mail, MapPin, Phone, Github, Linkedin, Globe } from 'lucide-react';

const Footer = () => (
  <footer className="mt-24 border-t border-white/10 bg-navy-950/90">
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-electric-500 text-navy-950">
              <Sparkles className="h-5 w-5" />
            </div>
            <span className="font-display text-xl font-extrabold text-white">
              Event<span className="text-emerald-400">ora</span>
            </span>
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-slate-400">
            A modern full-stack Event and Volunteer Management System built with Node.js, Express,
            React, and MongoDB for organizations and communities.
          </p>
          <div className="mt-5 flex items-center gap-3 text-slate-400">
            <a href="https://github.com" target="_blank" rel="noreferrer" className="rounded-lg border border-white/10 bg-white/5 p-2 hover:border-emerald-400/50 hover:text-emerald-300" aria-label="GitHub">
              <Github className="h-4 w-4" />
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="rounded-lg border border-white/10 bg-white/5 p-2 hover:border-electric-400/50 hover:text-electric-300" aria-label="LinkedIn">
              <Linkedin className="h-4 w-4" />
            </a>
            <Link to="/about" className="rounded-lg border border-white/10 bg-white/5 p-2 hover:border-emerald-400/50 hover:text-emerald-300" aria-label="Website">
              <Globe className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-semibold uppercase tracking-wider text-white">Platform</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
            <li><Link to="/" className="hover:text-emerald-300">Home</Link></li>
            <li><Link to="/events" className="hover:text-emerald-300">Explore Events</Link></li>
            <li><Link to="/about" className="hover:text-emerald-300">About Us</Link></li>
            <li><Link to="/contact" className="hover:text-emerald-300">Contact Support</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold uppercase tracking-wider text-white">Get Started</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
            <li><Link to="/register" className="hover:text-emerald-300">Create Account</Link></li>
            <li><Link to="/login" className="hover:text-emerald-300">Sign In</Link></li>
            <li><Link to="/dashboard" className="hover:text-emerald-300">User Dashboard</Link></li>
            <li><Link to="/events" className="hover:text-emerald-300">Become a Volunteer</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold uppercase tracking-wider text-white">Contact</h4>
          <ul className="mt-4 space-y-3 text-sm text-slate-400">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <span>Innovation Campus, Tech Avenue, Suite 400</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-electric-400" />
              <span>support@eventora.org</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>+1 (555) 010-2026</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row">
        <p>© {new Date().getFullYear()} Eventora — Event &amp; Volunteer Management System.</p>
        <p>Powered by React, Node.js, Express &amp; MongoDB</p>
      </div>
    </div>
  </footer>
);

export default Footer;
