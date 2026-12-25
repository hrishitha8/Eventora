const env = require('../config/env');
const { connectDB, disconnectDB } = require('../config/db');
const User = require('../models/User');
const EventCategory = require('../models/EventCategory');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const VolunteerApplication = require('../models/VolunteerApplication');
const Notification = require('../models/Notification');
const ActivityLog = require('../models/ActivityLog');
const Attendance = require('../models/Attendance');

const CATEGORIES = [
  { name: 'Technical', slug: 'technical', description: 'Hackathons, coding sprints, AI & engineering summits.', color: '#3b82f6', icon: 'Cpu' },
  { name: 'Cultural', slug: 'cultural', description: 'Music festivals, art exhibitions, and cultural showcases.', color: '#a855f7', icon: 'Music' },
  { name: 'Sports', slug: 'sports', description: 'Tournaments, marathons, and athletic community events.', color: '#f97316', icon: 'Trophy' },
  { name: 'Workshops', slug: 'workshops', description: 'Hands-on labs, design sprints, and skill-building sessions.', color: '#10b981', icon: 'Wrench' },
  { name: 'Seminars', slug: 'seminars', description: 'Expert talks, panels, and research symposiums.', color: '#06b6d4', icon: 'Presentation' },
  { name: 'Social Service', slug: 'social-service', description: 'Volunteering drives, charity events, and eco-initiatives.', color: '#22c55e', icon: 'HeartHandshake' },
  { name: 'Community Events', slug: 'community-events', description: 'Meetups, fairs, and neighborhood gatherings.', color: '#eab308', icon: 'Users' },
  { name: 'Others', slug: 'others', description: 'Special programs and multidisciplinary events.', color: '#64748b', icon: 'Sparkles' },
];

const daysFromNow = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
};

const runSeed = async () => {
  await connectDB();
  console.log('[Seed] Seeding Eventora database...');

  // 1. Seed Categories
  const categoryMap = new Map();
  for (const cat of CATEGORIES) {
    const doc = await EventCategory.findOneAndUpdate(
      { slug: cat.slug },
      cat,
      { upsert: true, new: true }
    );
    categoryMap.set(cat.name, doc._id);
  }
  console.log(`[Seed] Synced ${CATEGORIES.length} event categories.`);

  // 2. Seed Admin Account (idempotent)
  let admin = await User.findOne({ email: env.SEED_ADMIN_EMAIL.toLowerCase() });
  if (!admin) {
    admin = await User.create({
      fullName: env.SEED_ADMIN_NAME,
      email: env.SEED_ADMIN_EMAIL.toLowerCase(),
      phone: env.SEED_ADMIN_PHONE,
      password: env.SEED_ADMIN_PASSWORD,
      role: 'ADMIN',
      organization: 'Eventora Headquarters',
      skills: ['Event Strategy', 'Operations', 'Community Leadership'],
      bio: 'Platform administrator managing events, participant registrations, volunteers, and analytics.',
    });
    console.log(`[Seed] Created Admin account: ${admin.email}`);
  } else {
    console.log(`[Seed] Admin account already exists: ${admin.email}`);
  }

  // 3. Seed Demo Users (idempotent)
  const demoUsersData = [
    {
      fullName: 'Alex Morgan',
      email: env.SEED_DEMO_USER_EMAIL.toLowerCase(),
      phone: '+1-555-014-2026',
      password: env.SEED_DEMO_USER_PASSWORD,
      organization: 'State University of Technology',
      skills: ['Web Development', 'Event Coordination', 'Photography'],
      bio: 'Computer science student passionate about tech communities and civic volunteering.',
    },
    {
      fullName: 'Priya Sharma',
      email: 'priya.sharma@eventora.org',
      phone: '+1-555-019-4411',
      password: env.SEED_DEMO_USER_PASSWORD,
      organization: 'Green Horizon Collective',
      skills: ['Public Speaking', 'Hospitality', 'Social Media'],
      bio: 'Sustainability advocate and regular community event organizer.',
    },
    {
      fullName: 'Marcus Chen',
      email: 'marcus.chen@eventora.org',
      phone: '+1-555-013-8820',
      password: env.SEED_DEMO_USER_PASSWORD,
      organization: 'Metro Robotics Lab',
      skills: ['Technical Support', 'AV Setup', 'Crowd Management'],
      bio: 'Hardware engineer who enjoys supporting hackathons and maker workshops.',
    },
  ];

  const users = [];
  for (const data of demoUsersData) {
    let user = await User.findOne({ email: data.email });
    if (!user) {
      user = await User.create({ ...data, role: 'USER' });
    }
    users.push(user);
  }
  console.log(`[Seed] Synced ${users.length} demo users.`);

  // 4. Seed Sample Events if none exist
  const eventCount = await Event.countDocuments();
  if (eventCount === 0) {
    const sampleEvents = [
      {
        title: 'Global AI & Cloud Summit 2027',
        description:
          'A flagship full-day conference bringing together software engineers, AI researchers, and product leaders to explore generative systems, cloud-native architecture, and ethical deployment. Includes live demos, lightning talks, and networking lounges.',
        category: 'Technical',
        eventDate: daysFromNow(18),
        startTime: '09:00',
        endTime: '17:30',
        venue: 'Grand Horizon Convention Hall, Downtown',
        imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
        totalSeats: 250,
        availableSeats: 248,
        registrationDeadline: daysFromNow(15),
        organizer: 'Eventora Tech Council',
        requirements: 'Bring your laptop and government/student ID for badge check-in.',
        volunteerRequirements: 'Tech-savvy volunteers for registration desk, AV support, and speaker liaison.',
        volunteerSlotsNeeded: 20,
        isFeatured: true,
        status: 'Published',
      },
      {
        title: 'Neon Nights Cultural Festival',
        description:
          'Celebrate music, dance, digital art installations, and culinary diversity across three open-air stages. Featuring independent bands, student ensembles, and interactive light sculptures.',
        category: 'Cultural',
        eventDate: daysFromNow(28),
        startTime: '16:00',
        endTime: '22:30',
        venue: 'Emerald Amphitheater & Central Lawn',
        imageUrl: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80',
        totalSeats: 400,
        availableSeats: 399,
        registrationDeadline: daysFromNow(25),
        organizer: 'Arts & Culture Society',
        requirements: 'Entry pass required. Outside glassware is not permitted.',
        volunteerRequirements: 'Friendly volunteers for hospitality, crowd guidance, and photography.',
        volunteerSlotsNeeded: 30,
        isFeatured: true,
        status: 'Published',
      },
      {
        title: 'Full-Stack React & Node.js Bootcamp',
        description:
          'An intensive hands-on workshop guiding participants from REST API architecture and MongoDB schema design to polished React interfaces, authentication, and cloud deployment.',
        category: 'Workshops',
        eventDate: daysFromNow(10),
        startTime: '10:00',
        endTime: '16:00',
        venue: 'Innovation Lab 4B, Engineering Wing',
        imageUrl: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80',
        totalSeats: 60,
        availableSeats: 59,
        registrationDeadline: daysFromNow(8),
        organizer: 'DevForge Academy',
        requirements: 'Laptop with Node.js 18+ and VS Code installed.',
        volunteerRequirements: 'Mentors familiar with JavaScript, Git, or MongoDB.',
        volunteerSlotsNeeded: 8,
        isFeatured: true,
        status: 'Published',
      },
      {
        title: 'Clean Coastlines & Urban Tree Drive',
        description:
          'Join hundreds of volunteers for a morning dedicated to planting 500 native saplings and revitalizing the riverfront promenade. Refreshments, gloves, and saplings are provided.',
        category: 'Social Service',
        eventDate: daysFromNow(14),
        startTime: '07:00',
        endTime: '12:00',
        venue: 'Riverside Eco Park, Gate 2',
        imageUrl: 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=1200&q=80',
        totalSeats: 180,
        availableSeats: 180,
        registrationDeadline: daysFromNow(12),
        organizer: 'Green Horizon Collective',
        requirements: 'Wear comfortable outdoor shoes and bring a reusable water bottle.',
        volunteerRequirements: 'Team leads to coordinate planting zones and distribute supplies.',
        volunteerSlotsNeeded: 25,
        isFeatured: false,
        status: 'Published',
      },
      {
        title: 'City Half-Marathon & Fun Run',
        description:
          'Annual 5K, 10K, and Half-Marathon supporting youth athletics scholarships. Open to beginners and seasoned runners with chip timing, hydration stations, and finisher medals.',
        category: 'Sports',
        eventDate: daysFromNow(40),
        startTime: '06:00',
        endTime: '11:30',
        venue: 'Harborview Boulevard Start Plaza',
        imageUrl: 'https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?auto=format&fit=crop&w=1200&q=80',
        totalSeats: 500,
        availableSeats: 500,
        registrationDeadline: daysFromNow(34),
        organizer: 'Metro Athletics Federation',
        requirements: 'Signed waiver and running bib pickup 30 minutes before start.',
        volunteerRequirements: 'Route marshals, water-station crew, and medal desk volunteers.',
        volunteerSlotsNeeded: 40,
        isFeatured: false,
        status: 'Published',
      },
      {
        title: 'Cybersecurity & Privacy Executive Seminar',
        description:
          'Learn modern zero-trust architecture, API hardening, incident response readiness, and regulatory compliance from leading CISOs and security researchers.',
        category: 'Seminars',
        eventDate: daysFromNow(22),
        startTime: '13:30',
        endTime: '17:00',
        venue: 'Auditorium C, Business Tower',
        imageUrl: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1200&q=80',
        totalSeats: 120,
        availableSeats: 120,
        registrationDeadline: daysFromNow(19),
        organizer: 'ShieldNet Forum',
        requirements: 'Business casual attire recommended.',
        volunteerRequirements: 'Registration check-in and microphone runners during Q&A.',
        volunteerSlotsNeeded: 6,
        isFeatured: false,
        status: 'Published',
      },
      {
        title: 'Community Makers & Startup Showcase',
        description:
          'An open community expo connecting indie builders, student startups, and local mentors. Pitch booths, live prototypes, and speed-mentoring tables.',
        category: 'Community Events',
        eventDate: daysFromNow(32),
        startTime: '11:00',
        endTime: '18:00',
        venue: 'Civic Innovation Commons',
        imageUrl: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80',
        totalSeats: 200,
        availableSeats: 200,
        registrationDeadline: daysFromNow(29),
        organizer: 'Eventora Community Guild',
        requirements: 'Bring business cards or a digital QR profile for networking.',
        volunteerRequirements: 'Booth setup assistants and social media coverage crew.',
        volunteerSlotsNeeded: 15,
        isFeatured: false,
        status: 'Published',
      },
      {
        title: 'Annual Civic Leadership Forum (Archive)',
        description:
          'Our previous flagship gathering featuring workshops on inclusive event planning, nonprofit operations, and measurable community impact.',
        category: 'Seminars',
        eventDate: daysFromNow(-20),
        startTime: '09:30',
        endTime: '16:00',
        venue: 'Central Heritage Auditorium',
        imageUrl: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=1200&q=80',
        totalSeats: 150,
        availableSeats: 149,
        registrationDeadline: daysFromNow(-23),
        organizer: 'Eventora Headquarters',
        requirements: 'Completed archive event.',
        volunteerRequirements: 'Event concluded.',
        volunteerSlotsNeeded: 12,
        isFeatured: false,
        status: 'Completed',
      },
    ];

    const createdEvents = await Event.insertMany(
      sampleEvents.map((e) => ({
        ...e,
        categoryRef: categoryMap.get(e.category) || null,
        createdBy: admin._id,
      }))
    );
    console.log(`[Seed] Created ${createdEvents.length} sample events.`);

    // 5. Seed Sample Registrations, Volunteer Applications, Attendance & Notifications
    const [aiSummit, culturalFest, bootcamp, ecoDrive, , , , pastForum] = createdEvents;
    const [alex, priya, marcus] = users;

    await Registration.insertMany([
      {
        user: alex._id,
        event: aiSummit._id,
        status: 'Approved',
        seatReserved: true,
        reviewedBy: admin._id,
        reviewedAt: new Date(),
        notes: 'Excited for the cloud-native track.',
      },
      {
        user: priya._id,
        event: aiSummit._id,
        status: 'Approved',
        seatReserved: true,
        reviewedBy: admin._id,
        reviewedAt: new Date(),
      },
      {
        user: marcus._id,
        event: culturalFest._id,
        status: 'Approved',
        seatReserved: true,
        reviewedBy: admin._id,
        reviewedAt: new Date(),
      },
      {
        user: alex._id,
        event: bootcamp._id,
        status: 'Approved',
        seatReserved: true,
        reviewedBy: admin._id,
        reviewedAt: new Date(),
      },
      {
        user: priya._id,
        event: ecoDrive._id,
        status: 'Pending',
        seatReserved: false,
        notes: 'Bringing two extra pairs of gardening gloves.',
      },
      {
        user: alex._id,
        event: pastForum._id,
        status: 'Approved',
        participationStatus: 'Attended',
        seatReserved: true,
        reviewedBy: admin._id,
        reviewedAt: daysFromNow(-24),
        registeredAt: daysFromNow(-26),
      },
    ]);

    await VolunteerApplication.insertMany([
      {
        user: alex._id,
        event: culturalFest._id,
        fullName: alex.fullName,
        email: alex.email,
        phone: alex.phone,
        skills: ['Photography', 'Social Media'],
        preferredRole: 'Photography',
        previousExperience: 'Shot event photos for 3 campus festivals.',
        availability: 'Full day (3 PM - 11 PM)',
        motivation: 'I love capturing authentic community moments and supporting local artists.',
        status: 'Approved',
        reviewedBy: admin._id,
        reviewedAt: new Date(),
        reviewNote: 'Great portfolio — assigned to Main Stage.',
      },
      {
        user: marcus._id,
        event: aiSummit._id,
        fullName: marcus.fullName,
        email: marcus.email,
        phone: marcus.phone,
        skills: ['Technical Support', 'AV Setup'],
        preferredRole: 'Technical Support',
        previousExperience: 'Managed sound & projector rigs for Metro Robotics Lab.',
        availability: 'Full day (8 AM - 6 PM)',
        motivation: 'Happy to ensure seamless demos and speaker transitions all day.',
        status: 'Approved',
        reviewedBy: admin._id,
        reviewedAt: new Date(),
      },
      {
        user: priya._id,
        event: ecoDrive._id,
        fullName: priya.fullName,
        email: priya.email,
        phone: priya.phone,
        skills: ['Event Coordination', 'Hospitality'],
        preferredRole: 'Event Coordinator',
        previousExperience: 'Led 4 neighborhood clean-up campaigns.',
        availability: 'Morning shift (6:30 AM - 12:30 PM)',
        motivation: 'Passionate about environmental action and guiding new volunteers.',
        status: 'Pending',
      },
    ]);

    await Attendance.create({
      user: alex._id,
      event: pastForum._id,
      roleType: 'Participant',
      status: 'Present',
      markedBy: admin._id,
      checkInTime: daysFromNow(-20),
      remarks: 'Checked in on time.',
    });

    await Notification.insertMany([
      {
        user: alex._id,
        title: 'Registration Approved',
        message: `Your seat for "${aiSummit.title}" is confirmed!`,
        type: 'registration_approved',
        relatedEvent: aiSummit._id,
        link: '/dashboard/registrations',
      },
      {
        user: alex._id,
        title: 'Volunteer Application Approved',
        message: `You are approved as Photography volunteer for "${culturalFest.title}".`,
        type: 'volunteer_approved',
        relatedEvent: culturalFest._id,
        link: '/dashboard/volunteers',
      },
      {
        user: admin._id,
        title: 'Pending Reviews Waiting',
        message: 'You have 1 participant registration and 1 volunteer application awaiting review.',
        type: 'system',
        link: '/admin/registrations',
      },
    ]);

    await ActivityLog.create({
      actor: admin._id,
      actorRole: 'ADMIN',
      action: 'DATABASE_SEEDED',
      entityType: 'System',
      description: 'Initial Eventora catalog, demo users, registrations, and volunteer data seeded.',
    });

    console.log('[Seed] Seeded sample registrations, volunteers, attendance, and notifications.');
  } else {
    console.log(`[Seed] Events collection already has ${eventCount} documents. Skipping sample event creation.`);
  }

  console.log('[Seed] Completed successfully!');
  console.log(`[Seed] Admin Login: ${env.SEED_ADMIN_EMAIL} / ${env.SEED_ADMIN_PASSWORD}`);
  console.log(`[Seed] Demo User Login: ${env.SEED_DEMO_USER_EMAIL} / ${env.SEED_DEMO_USER_PASSWORD}`);
  await disconnectDB();
};

runSeed().catch(async (err) => {
  console.error('[Seed] Error:', err);
  await disconnectDB();
  process.exit(1);
});
