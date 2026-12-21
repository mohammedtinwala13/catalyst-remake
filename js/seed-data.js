/*
 * CATALYST sample content.
 * Everything in this file is FICTIONAL prototype content. It is read-only seed data:
 * user-created records live in the active storage adapter (see store.js), never here.
 */
(function () {
  'use strict';

  const startups = [
    {
      id: 'greencart', name: 'GreenCart', industry: 'ClimateTech', stage: 'MVP', city: 'Mumbai', founderId: 'aarav-mehta',
      model: 'B2C / marketplace', traction: 'Pilot across 4 neighbourhoods',
      desc: 'Making neighbourhood grocery delivery lower-waste and more local.',
      about: 'GreenCart is exploring how neighbourhood grocery delivery can use less packaging and shorter routes. The team is running a small pilot and learning from the shops and households taking part.'
    },
    {
      id: 'finleap', name: 'FinLeap', industry: 'FinTech', stage: 'Prototype', city: 'Mumbai', founderId: 'rhea-shah',
      model: 'B2B SaaS', traction: 'Private beta',
      desc: 'Simple cash-flow tools for India’s independent businesses.',
      about: 'FinLeap is building cash-flow tools for small, independent businesses that do not have a finance team. The product is in a private beta with a handful of testers.'
    },
    {
      id: 'agrikart', name: 'AgriKart', industry: 'AgriTech', stage: 'Early revenue', city: 'Pune', founderId: 'kabir-deshmukh',
      model: 'B2B marketplace', traction: '12 grower partners',
      desc: 'A clearer route from regional growers to city kitchens.',
      about: 'AgriKart connects regional growers with city kitchens through a simpler ordering and delivery flow. The team works directly with its grower partners.'
    },
    {
      id: 'zenvoy', name: 'Zenvoy', industry: 'HealthTech', stage: 'Idea', city: 'Bengaluru', founderId: 'mira-iyer',
      model: 'B2C', traction: 'Concept research',
      desc: 'A calmer way for people to find trusted mental wellness support.',
      about: 'Zenvoy is at the concept-research stage. The founder is talking to people about how they look for wellbeing support today, and is looking for a technical co-founder.'
    },
    {
      id: 'ledgerly', name: 'LedgerLy', industry: 'SaaS', stage: 'MVP', city: 'Mumbai', founderId: 'dev-patel',
      model: 'B2B SaaS', traction: '120 early users',
      desc: 'Bookkeeping that feels less like bookkeeping for new founders.',
      about: 'LedgerLy is simplifying bookkeeping for first-time founders. The MVP is live with an early group of users who are shaping what comes next.'
    }
  ];

  const founders = [
    { id: 'aarav-mehta', name: 'Aarav Mehta', roleTitle: 'Co-founder', startupId: 'greencart', city: 'Mumbai', skills: ['Operations', 'Climate', 'Partnerships'], bio: 'Building more thoughtful local commerce.' },
    { id: 'rhea-shah', name: 'Rhea Shah', roleTitle: 'Founder', startupId: 'finleap', city: 'Mumbai', skills: ['FinTech', 'Product', 'Research'], bio: 'Making finance tools easier for small teams.' },
    { id: 'kabir-deshmukh', name: 'Kabir Deshmukh', roleTitle: 'Co-founder', startupId: 'agrikart', city: 'Pune', skills: ['AgriTech', 'Supply chain', 'Sales'], bio: 'Connecting regional growers with new markets.' },
    { id: 'mira-iyer', name: 'Mira Iyer', roleTitle: 'Founder', startupId: 'zenvoy', city: 'Bengaluru', skills: ['HealthTech', 'Research', 'Design'], bio: 'Exploring calmer ways to find trusted support.' },
    { id: 'dev-patel', name: 'Dev Patel', roleTitle: 'Founder', startupId: 'ledgerly', city: 'Mumbai', skills: ['SaaS', 'Finance', 'Product'], bio: 'Making bookkeeping friendlier for new founders.' }
  ];

  // Supported opportunity types: 'Internship', 'Freelance', 'Competition' and 'Co-founder'.
  const opportunities = [
    {
      id: 'greencart-product-design-intern', startupId: 'greencart', type: 'Internship', title: 'Product Design Intern',
      city: 'Mumbai', mode: 'Hybrid', comp: '₹12,000/month', duration: '3 months', skills: ['Figma', 'Research', 'Prototyping'],
      desc: 'Help shape how households order and receive groceries during GreenCart’s neighbourhood pilot. You will sketch flows, test prototypes with real users and work closely with the founders.',
      status: 'open', createdAt: '2026-11-18T09:00:00.000Z'
    },
    {
      id: 'ledgerly-frontend-intern', startupId: 'ledgerly', type: 'Internship', title: 'Frontend Engineering Intern',
      city: 'Mumbai', mode: 'Remote', comp: '₹15,000/month', duration: '4 months', skills: ['JavaScript', 'React', 'CSS'],
      desc: 'Build and polish interface features for LedgerLy’s MVP. You will ship small, well-tested improvements and learn how an early-stage product team works.',
      status: 'open', createdAt: '2026-11-25T09:00:00.000Z'
    },
    {
      id: 'finleap-data-dashboard-intern', startupId: 'finleap', type: 'Internship', title: 'Data Dashboard Intern',
      city: 'Mumbai', mode: 'Remote', comp: 'Project stipend', duration: '6 weeks', skills: ['React', 'TypeScript', 'Data'],
      desc: 'Build a lightweight inventory dashboard for FinLeap’s private beta, turning raw numbers into views that small businesses can act on.',
      status: 'open', createdAt: '2026-12-02T09:00:00.000Z'
    },
    {
      id: 'greencart-packaging-illustration', startupId: 'greencart', type: 'Freelance', title: 'Packaging Illustration Project',
      city: 'Mumbai', mode: 'Remote', comp: '₹9,000 per project', duration: '2 weeks', skills: ['Illustration', 'Branding', 'Figma'],
      desc: 'Design a small set of illustrations for GreenCart’s reusable packaging. It is a one-off paid project with a clear brief, so you can fit it around your studies and add it to your portfolio.',
      status: 'open', createdAt: '2026-12-10T09:00:00.000Z'
    },
    {
      id: 'agrikart-pricing-challenge', startupId: 'agrikart', type: 'Competition', title: 'Fair Pricing Challenge',
      city: 'Pune', mode: 'Remote', comp: 'Winning team gets a paid pilot', duration: '3 weeks', skills: ['Data', 'Research', 'Product'],
      desc: 'Open to student teams. Propose a simple way for AgriKart to show growers a fair price before they sell. The best idea is invited to run a small paid pilot with the AgriKart team.',
      status: 'open', createdAt: '2026-12-12T09:00:00.000Z'
    },
    {
      id: 'zenvoy-technical-cofounder', startupId: 'zenvoy', type: 'Co-founder', title: 'Technical Co-founder',
      city: 'Bengaluru', mode: 'Hybrid', comp: 'Equity discussion', duration: 'Long term', skills: ['Product', 'Engineering', 'AI'],
      desc: 'Join the founder of Zenvoy to shape a more human way of finding wellbeing support. You would own the technical direction and build the first version with the founder.',
      status: 'open', createdAt: '2026-12-05T09:00:00.000Z'
    },
    {
      id: 'agrikart-growth-cofounder', startupId: 'agrikart', type: 'Co-founder', title: 'Growth Co-founder',
      city: 'Pune', mode: 'On-site', comp: 'Discuss with founder', duration: 'Full-time', skills: ['Growth', 'Partnerships', 'Writing'],
      desc: 'Work with AgriKart’s founder on growth, partnerships and the story of the company as it brings more grower partners onto the platform.',
      status: 'open', createdAt: '2026-12-09T09:00:00.000Z'
    }
  ];

  window.CatalystSeed = Object.freeze({
    startups, founders, opportunities,
    industries: ['AgriTech', 'ClimateTech', 'EdTech', 'FinTech', 'HealthTech', 'SaaS', 'Other'],
    stages: ['Idea', 'Prototype', 'MVP', 'Early revenue'],
    modes: ['Remote', 'Hybrid', 'On-site'],
    opportunityTypes: ['Internship', 'Freelance', 'Competition', 'Co-founder'],
    // Skills offered in the sign-up and profile pickers. Names match the skills used on opportunities so matches can be found.
    skills: ['Figma', 'UI/UX design', 'Prototyping', 'Graphic design', 'Branding', 'Illustration', 'Video editing', 'JavaScript', 'React', 'CSS', 'TypeScript', 'Python', 'SQL', 'Mobile apps', 'Machine learning', 'AI', 'Cloud', 'Cybersecurity', 'Blockchain', 'Engineering', 'Data', 'Excel', 'Product', 'Project management', 'Research', 'Customer research', 'Growth', 'Marketing', 'Social media', 'SEO', 'Writing', 'Sales', 'Partnerships', 'Operations', 'Supply chain', 'Finance', 'Legal', 'HR', 'Public speaking'],
    // Founders can move an application to these statuses; students can withdraw.
    founderStatuses: ['In review', 'Shortlisted', 'Accepted', 'Not selected']
  });
})();
