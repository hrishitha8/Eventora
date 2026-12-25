import { Link } from 'react-router-dom';
import { ShieldCheck, Users, Target, Database, ArrowRight } from 'lucide-react';

const AboutPage = () => (
  <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
    <div className="mx-auto max-w-3xl text-center">
      <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">About Eventora</p>
      <h1 className="mt-3 font-display text-4xl font-extrabold text-white sm:text-5xl">
        Purpose-Built for Modern <span className="gradient-text">Events &amp; Volunteers</span>
      </h1>
      <p className="mt-5 text-base leading-relaxed text-slate-300">
        Eventora is a production-grade full-stack web platform engineered with Node.js, Express,
        React, and MongoDB to help academic institutions, nonprofits, and communities orchestrate
        high-impact events with clarity and security.
      </p>
    </div>

    <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2">
      {[
        {
          icon: Target,
          title: 'Our Mission',
          text: 'Eliminate spreadsheets, manual email chains, and overbooking by unifying event discovery, participant approvals, volunteer onboarding, and document handling into one intuitive command center.',
        },
        {
          icon: ShieldCheck,
          title: 'Security First Architecture',
          text: 'Every account uses salted bcrypt password hashes, signed JWT tokens, strict role-based access control, rate limiting, NoSQL injection sanitization, and private authenticated file downloads.',
        },
        {
          icon: Database,
          title: 'Normalized MongoDB Design',
          text: 'Built around 10 structured Mongoose collections — users, events, registrations, volunteerApplications, documents, notifications, eventCategories, attendance, activityLogs, and reports.',
        },
        {
          icon: Users,
          title: 'Volunteer Empowerment',
          text: 'Members can apply for tailored roles, attach supporting credentials, withdraw or track applications, and build a verifiable log of participated events.',
        },
      ].map((card) => {
        const Icon = card.icon;
        return (
          <div key={card.title} className="glass-card card-3d p-7">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/15 text-emerald-300">
              <Icon className="h-6 w-6" />
            </div>
            <h2 className="text-xl font-bold text-white">{card.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">{card.text}</p>
          </div>
        );
      })}
    </div>

    <div className="glass-panel mt-14 p-8 text-center sm:p-10">
      <h2 className="font-display text-2xl font-bold text-white">Start Exploring Today</h2>
      <p className="mx-auto mt-2 max-w-xl text-sm text-slate-400">
        Browse published events, claim your seat, or join the volunteer crew powering upcoming experiences.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-4">
        <Link to="/events" className="btn-primary">
          Explore Events <ArrowRight className="h-4 w-4" />
        </Link>
        <Link to="/register" className="btn-secondary">
          Join Eventora
        </Link>
      </div>
    </div>
  </div>
);

export default AboutPage;
