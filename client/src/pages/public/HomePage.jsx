import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  HeartHandshake,
  ShieldCheck,
  BarChart3,
  FileLock2,
  Users,
  CalendarCheck2,
  Sparkles,
  CheckCircle2,
  Quote,
  Zap,
} from 'lucide-react';
import { eventAPI } from '../../services/endpoints';
import EventCard from '../../components/EventCard';
import Hero3DScene from '../../components/Hero3DScene';
import { SkeletonCard } from '../../components/Skeleton';
import { VOLUNTEER_ROLES } from '../../utils/constants';

const HomePage = () => {
  const [featured, setFeatured] = useState([]);
  const [upcoming, setUpcoming] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHome = async () => {
      try {
        const [featRes, upRes, statsRes] = await Promise.all([
          eventAPI.list({ featured: 'true', limit: 3 }),
          eventAPI.list({ upcoming: 'true', limit: 6, sort: 'eventDate' }),
          eventAPI.getStats(),
        ]);
        setFeatured(featRes.data.data.events || []);
        setUpcoming(upRes.data.data.events || []);
        setStats(statsRes.data.data);
      } catch {
        // Keep clean empty state if backend is offline
      } finally {
        setLoading(false);
      }
    };
    loadHome();
  }, []);

  const howItWorks = [
    {
      step: '01',
      title: 'Create Your Profile',
      desc: 'Sign up securely with bcrypt-protected credentials and highlight your skills and organization.',
      icon: Users,
    },
    {
      step: '02',
      title: 'Discover & Register',
      desc: 'Search curated events across tech, culture, workshops, and social drives with live seat counts.',
      icon: CalendarCheck2,
    },
    {
      step: '03',
      title: 'Volunteer & Track Impact',
      desc: 'Apply for volunteer roles, upload supporting docs, and monitor real-time approval updates.',
      icon: HeartHandshake,
    },
  ];

  const features = [
    {
      title: 'Atomic Seat Management',
      desc: 'Transaction-safe database updates guarantee zero overbooking even during peak registration traffic.',
      icon: ShieldCheck,
      accent: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/30',
    },
    {
      title: 'Live Analytics & CSV Reports',
      desc: 'Interactive Recharts dashboards and instant CSV exports powered by MongoDB aggregation pipelines.',
      icon: BarChart3,
      accent: 'text-electric-400 bg-electric-500/15 border-electric-500/30',
    },
    {
      title: 'Secure Private Documents',
      desc: 'Multer-validated uploads stored privately with role-authorized streaming downloads.',
      icon: FileLock2,
      accent: 'text-teal-300 bg-teal-500/15 border-teal-500/30',
    },
    {
      title: 'Role-Based Workflows',
      desc: 'Dedicated portals for members and admins with JWT verification and instant notifications.',
      icon: Zap,
      accent: 'text-purple-300 bg-purple-500/15 border-purple-500/30',
    },
  ];

  const testimonials = [
    {
      name: 'Dr. Elena Carter',
      role: 'Director, Campus Innovation Hub',
      quote:
        'Eventora cut our registration approval turnaround by 70%. The live seat counters and volunteer roster changed how we run summits.',
    },
    {
      name: 'Priya Sharma',
      role: 'Lead Volunteer Coordinator',
      quote:
        'Applying for roles, attaching certifications, and tracking approval notifications from one dashboard feels genuinely effortless.',
    },
    {
      name: 'Marcus Chen',
      role: 'Technical Operations Lead',
      quote:
        'Exporting clean CSV attendance and volunteer participation reports straight from MongoDB saved our team hours after every event.',
    },
  ];

  return (
    <div className="relative overflow-hidden">
      {/* Background decorative grid */}
      <div className="bg-grid pointer-events-none absolute inset-x-0 top-0 h-[680px] opacity-40 [mask-image:linear-gradient(to_bottom,white,transparent)]" />

      {/* HERO SECTION */}
      <section className="relative mx-auto max-w-7xl px-4 pb-20 pt-14 sm:px-6 lg:px-8 lg:pt-20">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
            className="lg:col-span-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-semibold text-emerald-300 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5" />
              Next-Gen Event &amp; Volunteer Platform
            </div>

            <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-[3.5rem]">
              Discover Events. <span className="gradient-text">Connect People.</span> Create Impact.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Explore exciting events, participate in meaningful experiences and become part of a
              community that makes a difference.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link to="/events" className="btn-primary px-6 py-3 text-sm">
                Explore Events <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/events?volunteer=true" className="btn-secondary px-6 py-3 text-sm">
                <HeartHandshake className="h-4 w-4 text-electric-400" /> Become a Volunteer
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Real-time seat tracking
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Secure document uploads
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Instant CSV analytics
              </span>
            </div>
          </motion.div>

          <div className="lg:col-span-6">
            <Hero3DScene stats={stats} />
          </div>
        </div>
      </section>

      {/* PLATFORM STATISTICS */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="glass-card grid grid-cols-2 divide-y divide-white/10 overflow-hidden sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          {[
            { label: 'Published Events', value: stats?.totalEvents ?? 0, color: 'text-emerald-300' },
            { label: 'Upcoming Experiences', value: stats?.upcomingEvents ?? 0, color: 'text-electric-300' },
            { label: 'Confirmed Participants', value: stats?.approvedRegistrations ?? 0, color: 'text-teal-300' },
            { label: 'Approved Volunteers', value: stats?.approvedVolunteers ?? 0, color: 'text-purple-300' },
          ].map((s) => (
            <div key={s.label} className="p-6 text-center">
              <p className={`font-display text-3xl font-extrabold sm:text-4xl ${s.color}`}>
                {s.value}
              </p>
              <p className="mt-1 text-xs font-medium uppercase tracking-wider text-slate-400">
                {s.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURED EVENTS */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">Handpicked Highlights</p>
            <h2 className="mt-1.5 font-display text-3xl font-bold text-white">Featured Events</h2>
          </div>
          <Link to="/events" className="inline-flex items-center gap-1.5 text-sm font-semibold text-electric-300 hover:text-electric-200">
            View all events <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {loading
            ? Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)
            : featured.length > 0
            ? featured.map((ev) => <EventCard key={ev._id} event={ev} />)
            : (
              <div className="glass-card col-span-full p-10 text-center text-sm text-slate-400">
                No featured events published yet. Start the backend and run the seed script to populate sample events.
              </div>
            )}
        </div>
      </section>

      {/* UPCOMING EVENTS */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-electric-400">On The Calendar</p>
            <h2 className="mt-1.5 font-display text-3xl font-bold text-white">Upcoming Events</h2>
          </div>
          <Link to="/events" className="btn-secondary text-xs">
            Browse Catalog <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {loading
            ? Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)
            : upcoming.slice(0, 6).map((ev) => <EventCard key={ev._id} event={ev} />)}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">Seamless Workflow</p>
          <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">How It Works</h2>
          <p className="mt-3 text-sm text-slate-400">
            From discovery to verified participation in three streamlined steps.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {howItWorks.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="glass-card card-3d relative p-7">
                <span className="font-display text-5xl font-extrabold text-white/[0.06]">
                  {item.step}
                </span>
                <div className="-mt-6 mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/15 text-emerald-300">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* WHY CHOOSE OUR PLATFORM */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-electric-400">Built For Reliability</p>
          <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
            Why Choose Eventora?
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="glass-card card-3d p-6">
                <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl border ${f.accent}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-white">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* VOLUNTEER OPPORTUNITIES */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="glass-panel relative overflow-hidden p-8 sm:p-12">
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-emerald-500/20 blur-3xl" />
          <div className="relative grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">
                Volunteer Opportunities
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-white">
                Step Up Behind The Scenes
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Pick a role that matches your strengths, gain real operational experience, and earn
                verified community participation records across flagship events.
              </p>
              <Link to="/events" className="btn-primary mt-6">
                Explore Open Roles <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-6 lg:grid-cols-2">
              {VOLUNTEER_ROLES.map((role) => (
                <div
                  key={role}
                  className="rounded-xl border border-white/10 bg-navy-950/60 px-4 py-3 text-xs font-semibold text-slate-200 transition hover:border-emerald-400/40 hover:text-emerald-300"
                >
                  {role}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">Community Voices</p>
          <h2 className="mt-2 font-display text-3xl font-bold text-white">Trusted By Organizers &amp; Volunteers</h2>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {testimonials.map((t) => (
            <div key={t.name} className="glass-card flex flex-col justify-between p-6">
              <div>
                <Quote className="h-6 w-6 text-emerald-400/70" />
                <p className="mt-3 text-sm leading-relaxed text-slate-300">&ldquo;{t.quote}&rdquo;</p>
              </div>
              <div className="mt-5 border-t border-white/10 pt-4">
                <p className="text-sm font-bold text-white">{t.name}</p>
                <p className="text-xs text-slate-400">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-5xl px-4 pb-10 sm:px-6 lg:px-8">
        <div className="glass-panel relative overflow-hidden border-emerald-500/25 bg-gradient-to-br from-emerald-950/60 via-navy-900/90 to-electric-950/50 p-10 text-center sm:p-14">
          <h2 className="font-display text-3xl font-extrabold text-white sm:text-4xl">
            Ready to Lead or Join Your Next Event?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-300 sm:text-base">
            Create your free Eventora account to register seats, apply as a volunteer, and track
            your participation journey in real time.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link to="/register" className="btn-primary px-7 py-3">
              Create Free Account <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/contact" className="btn-secondary px-7 py-3">
              Contact Our Team
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
