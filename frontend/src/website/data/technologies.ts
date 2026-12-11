export interface TechCategory {
  id: string;
  name: string;
  description: string;
  technologies: string[];
}

export const TECH_CATEGORIES: TechCategory[] = [
  {
    id: 'frontend',
    name: 'Frontend Engineering',
    description: 'Accessible, responsive, and high-performance user interfaces.',
    technologies: ['React', 'TypeScript', 'Next.js', 'Tailwind CSS', 'HTML5 / CSS3', 'Framer Motion'],
  },
  {
    id: 'backend',
    name: 'Backend Engineering',
    description: 'Scalable APIs, microservices, and resilient business logic.',
    technologies: ['Node.js', 'Python', 'Java', '.NET Core', 'Go', 'GraphQL / REST'],
  },
  {
    id: 'mobile',
    name: 'Mobile Development',
    description: 'Cross-platform and native mobile experiences built for reliability.',
    technologies: ['React Native', 'Flutter', 'iOS (Swift)', 'Android (Kotlin)'],
  },
  {
    id: 'cloud-devops',
    name: 'Cloud & DevOps',
    description: 'Automated infrastructure, container orchestration, and CI/CD.',
    technologies: ['AWS', 'Microsoft Azure', 'Google Cloud', 'Docker', 'Kubernetes', 'Terraform', 'GitHub Actions'],
  },
  {
    id: 'databases',
    name: 'Databases',
    description: 'Relational, NoSQL, and analytical data stores.',
    technologies: ['PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'SQL Server', 'DynamoDB'],
  },
  {
    id: 'ai-data',
    name: 'AI & Data',
    description: 'Data pipelines, warehousing, and governed AI integrations.',
    technologies: ['Python', 'Apache Spark', 'Snowflake', 'BigQuery', 'Power BI', 'LLM APIs'],
  },
  {
    id: 'qa',
    name: 'Quality Assurance',
    description: 'Automated end-to-end, API, and performance testing.',
    technologies: ['Playwright', 'Cypress', 'Selenium', 'JMeter', 'Postman', 'Jest'],
  },
];
