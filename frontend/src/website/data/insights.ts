export interface InsightArticle {
  slug: string;
  title: string;
  category: string;
  readTime: string;
  publishedLabel: string;
  excerpt: string;
  sections: {
    heading: string;
    paragraphs: string[];
  }[];
  relatedSlugs: string[];
}

export const INSIGHTS: InsightArticle[] = [
  {
    slug: 'future-of-enterprise-technology',
    title: 'The Future of Enterprise Technology: Composable, Resilient, and Human-Centric',
    category: 'Enterprise Strategy',
    readTime: '5 min read',
    publishedLabel: 'Editorial Perspective',
    excerpt:
      'How modern enterprises are moving away from rigid monoliths toward modular architectures that adapt to change.',
    sections: [
      {
        heading: 'From Monoliths to Composable Systems',
        paragraphs: [
          'Enterprise technology is shifting from large, tightly coupled platforms to modular, API-first ecosystems. Composable architectures allow organizations to evolve individual capabilities without disrupting the entire business.',
          'By separating core domain services from presentation layers, teams can iterate faster on customer experiences while maintaining stability in underlying operations.',
        ],
      },
      {
        heading: 'Resilience as a Design Principle',
        paragraphs: [
          'Modern digital operations demand high availability and predictable recovery. Designing for resilience means building observability, automated failover, and clear service boundaries from day one.',
        ],
      },
    ],
    relatedSlugs: ['modern-software-engineering', 'cloud-modernization'],
  },
  {
    slug: 'modern-software-engineering',
    title: 'Modern Software Engineering: Balancing Velocity with Long-Term Maintainability',
    category: 'Software Engineering',
    readTime: '6 min read',
    publishedLabel: 'Engineering Practice',
    excerpt:
      'Why clean architecture, automated quality gates, and developer experience are the true drivers of sustainable delivery speed.',
    sections: [
      {
        heading: 'Speed Without Shortcuts',
        paragraphs: [
          'True engineering velocity is measured over quarters and years, not just the first sprint. Teams that invest in clear module boundaries, strong typing, and automated testing ship more consistently over time.',
        ],
      },
      {
        heading: 'Quality Embedded in the Pipeline',
        paragraphs: [
          'Integrating unit, integration, and end-to-end checks into CI/CD pipelines catches regressions early—when they are least expensive to fix.',
        ],
      },
    ],
    relatedSlugs: ['future-of-enterprise-technology', 'building-scalable-digital-products'],
  },
  {
    slug: 'ai-driven-business-transformation',
    title: 'AI-Driven Business Transformation: Moving from Experimentation to Governed Value',
    category: 'AI & Automation',
    readTime: '5 min read',
    publishedLabel: 'Technology Insights',
    excerpt:
      'A practical framework for identifying high-impact AI use cases while maintaining data security and human oversight.',
    sections: [
      {
        heading: 'Start With the Operational Bottleneck',
        paragraphs: [
          'Successful AI adoption begins with a clear business problem—such as document triage, knowledge retrieval, or workflow routing—rather than technology for its own sake.',
        ],
      },
      {
        heading: 'Governance and Human-in-the-Loop',
        paragraphs: [
          'Enterprise AI requires clear access controls, auditability, and human review checkpoints to ensure outputs remain accurate, secure, and aligned with organizational standards.',
        ],
      },
    ],
    relatedSlugs: ['cloud-modernization', 'future-of-enterprise-technology'],
  },
  {
    slug: 'cloud-modernization',
    title: 'Cloud Modernization: Designing Infrastructure for Reliability and Cost Clarity',
    category: 'Cloud & DevOps',
    readTime: '4 min read',
    publishedLabel: 'Cloud Architecture',
    excerpt:
      'How Infrastructure-as-Code and thoughtful workload placement help enterprises avoid cloud sprawl.',
    sections: [
      {
        heading: 'Repeatable Infrastructure',
        paragraphs: [
          'Managing cloud environments through Infrastructure-as-Code eliminates configuration drift and makes environments reproducible across development, staging, and production.',
        ],
      },
      {
        heading: 'Observability and Cost Governance',
        paragraphs: [
          'Pairing application telemetry with resource tagging gives engineering and finance teams shared visibility into performance and spend.',
        ],
      },
    ],
    relatedSlugs: ['modern-software-engineering', 'ai-driven-business-transformation'],
  },
  {
    slug: 'building-scalable-digital-products',
    title: 'Building Scalable Digital Products: Architecture Decisions That Matter Early',
    category: 'Product Engineering',
    readTime: '5 min read',
    publishedLabel: 'Architecture Guide',
    excerpt:
      'Key patterns in data modeling, API design, and frontend performance that prepare digital products for growth.',
    sections: [
      {
        heading: 'Design for Clarity First',
        paragraphs: [
          'Over-engineering early can slow teams down, while under-engineering creates painful rewrites. The right balance is clean, modular code with well-defined interfaces.',
        ],
      },
      {
        heading: 'Performance as a Feature',
        paragraphs: [
          'Fast, accessible interfaces and efficient database queries directly influence user trust and adoption.',
        ],
      },
    ],
    relatedSlugs: ['modern-software-engineering', 'future-of-enterprise-technology'],
  },
];
