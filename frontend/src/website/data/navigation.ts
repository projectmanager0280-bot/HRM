export interface NavItem {
  label: string;
  href: string;
  children?: {
    label: string;
    description: string;
    href: string;
  }[];
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'About Us', href: '/about' },
  {
    label: 'Services',
    href: '/services',
    children: [
      {
        label: 'Software Development',
        description: 'Custom enterprise applications built for scale and reliability.',
        href: '/services/software-development',
      },
      {
        label: 'Digital Transformation',
        description: 'Modernizing core operations and customer experiences.',
        href: '/services/digital-transformation',
      },
      {
        label: 'Cloud Solutions',
        description: 'Cloud architecture, migration, and resilient infrastructure.',
        href: '/services/cloud-solutions',
      },
      {
        label: 'Quality Engineering & Testing',
        description: 'Automated testing, performance validation, and release confidence.',
        href: '/services/quality-engineering',
      },
      {
        label: 'IT Consulting',
        description: 'Strategic technology advisory aligned with business goals.',
        href: '/services/it-consulting',
      },
      {
        label: 'View All Services',
        description: 'Explore our full suite of 10 enterprise capabilities.',
        href: '/services',
      },
    ],
  },
  { label: 'Industries', href: '/industries' },
  { label: 'Our Expertise', href: '/expertise' },
  { label: 'Insights', href: '/insights' },
  { label: 'Careers', href: '/careers' },
  { label: 'Contact Us', href: '/contact' },
];
