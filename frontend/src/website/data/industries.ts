export interface IndustryItem {
  id: string;
  name: string;
  summary: string;
  challenges: string[];
  opportunities: string[];
  relevantServices: string[];
  outcomes: string[];
}

export const INDUSTRIES: IndustryItem[] = [
  {
    id: 'banking-financial-services',
    name: 'Banking & Financial Services',
    summary:
      'Modernizing core financial platforms, digital onboarding, and secure data pipelines for regulated institutions.',
    challenges: [
      'Legacy core systems that limit real-time digital experiences.',
      'Strict security, auditability, and data governance requirements.',
    ],
    opportunities: [
      'API-driven banking and seamless omnichannel customer journeys.',
      'Automated compliance reporting and fraud-resilient architectures.',
    ],
    relevantServices: ['Software Development', 'Cybersecurity', 'Data Engineering & Analytics'],
    outcomes: ['Faster digital product launches', 'Strengthened security and audit readiness'],
  },
  {
    id: 'healthcare',
    name: 'Healthcare',
    summary:
      'Building interoperable, privacy-conscious digital health platforms and patient-centric applications.',
    challenges: [
      'Fragmented clinical and administrative data across systems.',
      'High standards for data privacy, uptime, and accessibility.',
    ],
    opportunities: [
      'Unified patient portals and streamlined care-team workflows.',
      'Interoperable data pipelines for operational and clinical insights.',
    ],
    relevantServices: ['Cloud Solutions', 'Quality Engineering & Testing', 'Enterprise Application Solutions'],
    outcomes: ['Improved care coordination', 'Reliable, accessible digital health experiences'],
  },
  {
    id: 'retail-ecommerce',
    name: 'Retail & E-commerce',
    summary:
      'Engineering scalable commerce platforms, inventory visibility, and personalized customer journeys.',
    challenges: [
      'Traffic spikes during seasonal events straining storefront performance.',
      'Disconnected inventory, order management, and customer data.',
    ],
    opportunities: [
      'Composable commerce architectures with fast, responsive storefronts.',
      'Real-time inventory and demand analytics across channels.',
    ],
    relevantServices: ['Software Development', 'Digital Transformation', 'Cloud Solutions'],
    outcomes: ['Higher conversion and checkout reliability', 'Unified omnichannel operations'],
  },
  {
    id: 'manufacturing',
    name: 'Manufacturing',
    summary:
      'Connecting shop-floor operations, supply chain visibility, and enterprise resource systems.',
    challenges: [
      'Manual reporting between production lines and enterprise systems.',
      'Limited real-time visibility into supply chain and equipment status.',
    ],
    opportunities: [
      'Integrated operational dashboards and automated workflow approvals.',
      'Predictive maintenance and data-driven production planning.',
    ],
    relevantServices: ['Enterprise Application Solutions', 'Data Engineering & Analytics', 'Artificial Intelligence & Automation'],
    outcomes: ['Streamlined supply chain coordination', 'Reduced operational bottlenecks'],
  },
  {
    id: 'education',
    name: 'Education',
    summary:
      'Creating accessible learning platforms, student information portals, and scalable digital campuses.',
    challenges: [
      'Outdated administrative portals and fragmented learning tools.',
      'Need for accessible, mobile-friendly experiences for students and faculty.',
    ],
    opportunities: [
      'Modern learning management integrations and unified student portals.',
      'Cloud-hosted platforms that scale reliably during peak enrollment.',
    ],
    relevantServices: ['Software Development', 'Cloud Solutions', 'Quality Engineering & Testing'],
    outcomes: ['Better student and faculty engagement', 'Dependable, accessible academic systems'],
  },
  {
    id: 'travel-hospitality',
    name: 'Travel & Hospitality',
    summary:
      'Delivering frictionless booking engines, guest experience portals, and real-time operational coordination.',
    challenges: [
      'Complex third-party reservation and payment integrations.',
      'High expectations for fast, mobile-first booking and check-in.',
    ],
    opportunities: [
      'Unified booking and guest-service platforms.',
      'Automated operational workflows for property and fleet management.',
    ],
    relevantServices: ['Digital Transformation', 'Software Development', 'IT Consulting'],
    outcomes: ['Seamless guest journeys', 'Improved operational responsiveness'],
  },
  {
    id: 'information-technology',
    name: 'Information Technology',
    summary:
      'Partnering with technology-driven organizations to accelerate product engineering, QA, and cloud delivery.',
    challenges: [
      'Scaling engineering capacity without compromising code quality.',
      'Maintaining velocity across complex multi-team architectures.',
    ],
    opportunities: [
      'Dedicated engineering and QA automation squads.',
      'Cloud-native modernization and DevSecOps enablement.',
    ],
    relevantServices: ['IT Staffing & Talent Solutions', 'Quality Engineering & Testing', 'Cloud Solutions'],
    outcomes: ['Accelerated product roadmaps', 'Consistent engineering and release standards'],
  },
];
