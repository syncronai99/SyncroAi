const fs = require('fs');
const path = require('path');
const config = require('./config');
const Settings = require('./models/Settings');
const Service = require('./models/Service');
const Project = require('./models/Project');
const Testimonial = require('./models/Testimonial');
const Inquiry = require('./models/Inquiry');

const readJsonIfExists = (filename, fallback) => {
  const filePath = path.join(config.dataDir, filename);
  if (!fs.existsSync(filePath)) return fallback;
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (err) {
    console.warn(`Warning: failed to parse ${filename}, using fallback:`, err.message);
    return fallback;
  }
};

const defaultSettings = {
  username: 'syncro',
  password: '2006',
  siteName: 'Syncro AI',
  tagline: 'The Future of Business Automation'
};

const defaultServices = [
  {
    id: '1',
    title: 'AI Consulting',
    icon: 'brain',
    description: 'Strategic AI advisory and implementation roadmaps tailored to your business. We analyze your operations, identify automation opportunities, and design a comprehensive AI transformation strategy that delivers measurable ROI within 90 days.',
    features: ['AI Readiness Assessment', 'Custom Roadmap Development', 'Technology Stack Selection', 'ROI Projection & KPIs']
  },
  {
    id: '2',
    title: 'Automated Email Reply System',
    icon: 'mail',
    description: 'Intelligent email automation that reads, understands, and responds to customer emails 24/7 with human-like precision. Reduce response times from hours to seconds while maintaining brand voice consistency across every interaction.',
    features: ['Smart Email Parsing', 'Context-Aware Responses', 'Brand Voice Training', 'Escalation Protocols']
  },
  {
    id: '3',
    title: 'Automated WhatsApp Reply System',
    icon: 'message-circle',
    description: 'Deploy AI-powered WhatsApp automation that handles customer queries, processes orders, and manages bookings round-the-clock. Convert 3x more leads with instant, personalized responses that never sleep.',
    features: ['Multi-Language Support', 'Order Processing', 'Appointment Booking', 'Payment Integration']
  },
  {
    id: '4',
    title: 'Workflow & Process Automation',
    icon: 'git-branch',
    description: 'End-to-end business process automation that eliminates repetitive tasks, reduces human error, and dramatically accelerates your operations. From data entry to complex multi-system workflows — we automate it all.',
    features: ['Process Mapping & Analysis', 'Custom Automation Flows', 'System Integration', 'Performance Monitoring']
  },
  {
    id: '5',
    title: '24/7 Customer Support & Booking Agent',
    icon: 'headphones',
    description: 'An always-on AI agent that handles customer support tickets, manages appointments, processes bookings, and resolves issues — all without human intervention. Scale your support capacity infinitely without scaling headcount.',
    features: ['Omnichannel Support', 'Real-Time Booking Management', 'Issue Resolution AI', 'Human Handoff Protocol']
  },
  {
    id: '6',
    title: 'Internal Staff & Knowledge Assistants',
    icon: 'users',
    description: 'Build intelligent internal AI assistants that empower your team with instant access to company knowledge, automate internal workflows, and accelerate onboarding. Transform your team\'s productivity from day one.',
    features: ['Company Knowledge Base AI', 'HR & Onboarding Automation', 'Internal FAQ Bot', 'Policy & Compliance Guidance']
  }
];

async function seedDatabase() {
  if ((await Settings.countDocuments()) === 0) {
    const settingsData = readJsonIfExists('settings.json', defaultSettings);
    await Settings.create(settingsData);
    console.log('Seeded Settings collection');
  }

  if ((await Service.countDocuments()) === 0) {
    const servicesData = readJsonIfExists('services.json', defaultServices);
    if (Array.isArray(servicesData) && servicesData.length > 0) {
      await Service.insertMany(servicesData);
      console.log(`Seeded ${servicesData.length} services`);
    }
  }

  if ((await Project.countDocuments()) === 0) {
    const projectsData = readJsonIfExists('projects.json', []);
    if (Array.isArray(projectsData) && projectsData.length > 0) {
      await Project.insertMany(projectsData);
      console.log(`Seeded ${projectsData.length} projects`);
    }
  }

  if ((await Testimonial.countDocuments()) === 0) {
    const testimonialsData = readJsonIfExists('testimonials.json', []);
    if (Array.isArray(testimonialsData) && testimonialsData.length > 0) {
      await Testimonial.insertMany(testimonialsData);
      console.log(`Seeded ${testimonialsData.length} testimonials`);
    }
  }

  if ((await Inquiry.countDocuments()) === 0) {
    const inquiriesData = readJsonIfExists('inquiries.json', []);
    if (Array.isArray(inquiriesData) && inquiriesData.length > 0) {
      await Inquiry.insertMany(inquiriesData);
      console.log(`Seeded ${inquiriesData.length} inquiries`);
    }
  }
}

module.exports = seedDatabase;
