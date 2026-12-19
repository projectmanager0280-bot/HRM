export interface ServiceItem {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  iconName:
    | 'Code2'
    | 'RefreshCw'
    | 'Cloud'
    | 'ShieldCheck'
    | 'Compass'
    | 'Users'
    | 'Database'
    | 'Cpu'
    | 'Layers'
    | 'Lock';
  heroSubtitle: string;
  introduction: string;
  challenges: string[];
  approach: string[];
  capabilities: string[];
  techStack: string[];
  benefits: string[];
  relatedSlugs: string[];
}

export const SERVICES: ServiceItem[] = [
  {
    id: 'software-development',
    slug: 'software-development',
    title: 'Software Development',
    shortDescription:
      'Custom enterprise applications engineered for resilience, maintainability, and long-term business value.',
    iconName: 'Code2',
    heroSubtitle:
      'Designing and building modular software systems that power core business operations.',
    introduction:
      'Modern organizations rely on software that can adapt as fast as their markets. We engineer custom web, mobile, and backend platforms using clean architecture, automated testing, and scalable design patterns.',
    challenges: [
      'Legacy monolithic systems that slow down feature delivery and increase maintenance costs.',
      'Disconnected internal tools creating data silos across departments.',
      'Performance bottlenecks under growing user and transaction volumes.',
    ],
    approach: [
      'Domain-driven architecture aligned with your operational workflows.',
      'Iterative delivery with continuous integration and automated quality gates.',
      'Clean, well-documented codebases built for long-term maintainability.',
    ],
    capabilities: [
      'Custom Enterprise Web Applications',
      'API Design & Microservices Architecture',
      'Legacy Application Modernization',
      'Cross-Platform Mobile Engineering',
      'System Integration & Middleware',
    ],
    techStack: ['React', 'TypeScript', 'Node.js', 'Python', 'Java', '.NET', 'PostgreSQL'],
    benefits: [
      'Faster time-to-market for new digital products',
      'Reduced technical debt and operational friction',
      'Consistent performance and reliability at scale',
    ],
    relatedSlugs: ['digital-transformation', 'quality-engineering', 'cloud-solutions'],
  },
  {
    id: 'digital-transformation',
    slug: 'digital-transformation',
    title: 'Digital Transformation',
    shortDescription:
      'Modernizing workflows, customer touchpoints, and operational systems for an agile digital enterprise.',
    iconName: 'RefreshCw',
    heroSubtitle:
      'Aligning technology modernization with measurable operational outcomes.',
    introduction:
      'Digital transformation is more than adopting new tools—it is about rethinking how technology enables people, processes, and customer experiences. We help organizations transition from manual or fragmented operations to unified digital ecosystems.',
    challenges: [
      'Manual, paper-heavy, or spreadsheet-driven processes that limit visibility.',
      'Fragmented customer experiences across web, mobile, and service channels.',
      'Difficulty integrating new digital initiatives with existing core systems.',
    ],
    approach: [
      'End-to-end process assessment to identify high-impact modernization opportunities.',
      'Phased transformation roadmaps that minimize operational disruption.',
      'Human-centered UX design paired with robust engineering execution.',
    ],
    capabilities: [
      'Business Process Digitization',
      'Customer Experience Modernization',
      'Enterprise Workflow Automation',
      'Legacy-to-Modern Platform Migration',
      'Digital Strategy & Roadmapping',
    ],
    techStack: ['React', 'Next.js', 'Cloud-Native APIs', 'Event-Driven Architecture', 'REST/GraphQL'],
    benefits: [
      'Streamlined operations and faster service delivery',
      'Improved visibility across business units',
      'Higher adaptability to changing market demands',
    ],
    relatedSlugs: ['software-development', 'it-consulting', 'enterprise-applications'],
  },
  {
    id: 'cloud-solutions',
    slug: 'cloud-solutions',
    title: 'Cloud Solutions',
    shortDescription:
      'Resilient cloud architecture, migration, and DevOps automation designed for security and cost efficiency.',
    iconName: 'Cloud',
    heroSubtitle:
      'Building scalable, observable, and cost-governed cloud foundations.',
    introduction:
      'Whether migrating workloads from on-premises infrastructure or optimizing cloud-native applications, we design cloud environments that balance performance, security, and operational control.',
    challenges: [
      'Unpredictable cloud spending and underutilized infrastructure resources.',
      'Complex, high-risk migrations of business-critical workloads.',
      'Manual deployment pipelines causing slow and error-prone releases.',
    ],
    approach: [
      'Infrastructure-as-Code (IaC) for repeatable, auditable environments.',
      'Zero-downtime migration strategies tailored to workload criticality.',
      'Automated CI/CD pipelines with built-in observability and governance.',
    ],
    capabilities: [
      'Cloud Architecture & Migration',
      'Containerization & Orchestration',
      'CI/CD & DevOps Automation',
      'Infrastructure as Code (IaC)',
      'Cloud Cost & Performance Optimization',
    ],
    techStack: ['AWS', 'Microsoft Azure', 'Google Cloud', 'Docker', 'Kubernetes', 'Terraform'],
    benefits: [
      'Improved system availability and disaster recovery readiness',
      'Faster, more predictable software release cycles',
      'Transparent cloud governance and resource efficiency',
    ],
    relatedSlugs: ['cybersecurity', 'software-development', 'data-engineering'],
  },
  {
    id: 'quality-engineering',
    slug: 'quality-engineering',
    title: 'Quality Engineering & Testing',
    shortDescription:
      'Comprehensive QA, test automation, and performance engineering to ensure every release is production-ready.',
    iconName: 'ShieldCheck',
    heroSubtitle:
      'Embedding quality across the entire software delivery lifecycle.',
    introduction:
      'Quality is not a final checkpoint—it is an engineering discipline. Our quality engineering practices combine automated testing, performance validation, and security checks to give teams confidence in every release.',
    challenges: [
      'Late-stage defect discovery leading to costly rework and delayed launches.',
      'Manual regression cycles that bottleneck agile release schedules.',
      'Performance degradation under peak user loads.',
    ],
    approach: [
      'Shift-left testing integrated directly into CI/CD pipelines.',
      'Maintainable automated test suites for UI, API, and integration layers.',
      'Load, stress, and reliability testing simulating real-world traffic.',
    ],
    capabilities: [
      'Test Automation Frameworks',
      'API & Integration Testing',
      'Performance & Load Testing',
      'Functional & Regression QA',
      'Continuous Testing in CI/CD',
    ],
    techStack: ['Playwright', 'Cypress', 'Selenium', 'JMeter', 'Postman', 'GitHub Actions'],
    benefits: [
      'Higher release confidence and fewer production incidents',
      'Faster regression cycles and shorter feedback loops',
      'Consistent user experience across browsers and devices',
    ],
    relatedSlugs: ['software-development', 'cloud-solutions', 'cybersecurity'],
  },
  {
    id: 'it-consulting',
    slug: 'it-consulting',
    title: 'IT Consulting',
    shortDescription:
      'Pragmatic technology advisory helping leadership make sound architecture, platform, and delivery decisions.',
    iconName: 'Compass',
    heroSubtitle:
      'Bridging business strategy and technical execution with clarity.',
    introduction:
      'Technology investments carry long-term consequences. We partner with business and technology leaders to evaluate architectures, define delivery roadmaps, and align engineering initiatives with measurable business priorities.',
    challenges: [
      'Unclear technology roadmaps or misaligned IT and business priorities.',
      'Complex vendor and platform selection decisions.',
      'Scaling engineering processes as organizations grow.',
    ],
    approach: [
      'Objective architecture reviews and technical due diligence.',
      'Practical, vendor-neutral recommendations grounded in engineering reality.',
      'Clear implementation blueprints with defined milestones.',
    ],
    capabilities: [
      'Technology Strategy & Roadmapping',
      'Enterprise Architecture Advisory',
      'Platform & Vendor Evaluation',
      'Delivery Process Optimization',
      'Technical Due Diligence',
    ],
    techStack: ['Enterprise Architecture', 'Agile Delivery', 'Cloud Governance', 'API Strategy'],
    benefits: [
      'Informed technology investment decisions',
      'Reduced architectural risk before major build commitments',
      'Stronger alignment between leadership and engineering teams',
    ],
    relatedSlugs: ['digital-transformation', 'enterprise-applications', 'cloud-solutions'],
  },
  {
    id: 'it-staffing',
    slug: 'it-staffing',
    title: 'IT Staffing & Talent Solutions',
    shortDescription:
      'Skilled engineering, QA, cloud, and data professionals integrated seamlessly into your delivery teams.',
    iconName: 'Users',
    heroSubtitle:
      'Extending your engineering capacity with vetted technology professionals.',
    introduction:
      'Building high-performing technology teams takes time. We help organizations scale their engineering, quality assurance, cloud, and data capabilities with professionals who integrate smoothly into your workflows and culture.',
    challenges: [
      'Long hiring cycles delaying critical project milestones.',
      'Difficulty sourcing specialized skills in cloud, data, or modern frontend/backend stacks.',
      'Need for flexible team scaling across project phases.',
    ],
    approach: [
      'Technical vetting focused on real-world engineering problem solving.',
      'Alignment on communication, timezone, and delivery practices.',
      'Ongoing support to ensure smooth onboarding and retention.',
    ],
    capabilities: [
      'Dedicated Engineering Augmentation',
      'Full-Stack & Mobile Developers',
      'QA & Automation Specialists',
      'Cloud & DevOps Engineers',
      'Data & Analytics Professionals',
    ],
    techStack: ['Full-Stack', 'Cloud & DevOps', 'QA Automation', 'Data Engineering', 'UI/UX'],
    benefits: [
      'Faster ramp-up for priority technology initiatives',
      'Access to specialized technical expertise on demand',
      'Seamless collaboration with your internal teams',
    ],
    relatedSlugs: ['software-development', 'quality-engineering', 'it-consulting'],
  },
  {
    id: 'data-engineering',
    slug: 'data-engineering',
    title: 'Data Engineering & Analytics',
    shortDescription:
      'Reliable data pipelines, modern warehousing, and analytics foundations that turn raw data into clarity.',
    iconName: 'Database',
    heroSubtitle:
      'Transforming fragmented data into governed, actionable intelligence.',
    introduction:
      'Accurate, timely data is essential for modern decision-making. We design and build data pipelines, warehouses, and analytics platforms that unify disparate sources into a single, trustworthy foundation.',
    challenges: [
      'Data trapped in siloed operational databases and legacy systems.',
      'Slow, fragile reporting pipelines that delay executive insights.',
      'Inconsistent data quality and lack of governance.',
    ],
    approach: [
      'Modular ELT/ETL pipelines with automated data quality checks.',
      'Scalable cloud data warehousing designed for analytical workloads.',
      'Clear data modeling that supports both BI dashboards and AI initiatives.',
    ],
    capabilities: [
      'Data Pipeline & ETL/ELT Engineering',
      'Cloud Data Warehousing',
      'Business Intelligence & Reporting',
      'Data Modeling & Governance',
      'Real-Time Data Streaming',
    ],
    techStack: ['Python', 'SQL', 'Apache Spark', 'Snowflake', 'BigQuery', 'Power BI'],
    benefits: [
      'Trusted, consistent data across business functions',
      'Faster access to operational and strategic insights',
      'A clean data foundation ready for advanced analytics and AI',
    ],
    relatedSlugs: ['ai-automation', 'cloud-solutions', 'enterprise-applications'],
  },
  {
    id: 'ai-automation',
    slug: 'ai-automation',
    title: 'Artificial Intelligence & Automation',
    shortDescription:
      'Practical AI integration and intelligent workflow automation built with governance and human oversight.',
    iconName: 'Cpu',
    heroSubtitle:
      'Applying AI and automation where they create measurable operational impact.',
    introduction:
      'We help enterprises move beyond experimentation to practical AI and automation—integrating intelligent document processing, predictive analytics, and governed AI workflows into real business operations.',
    challenges: [
      'Repetitive, high-volume manual workflows consuming team capacity.',
      'Difficulty integrating AI capabilities safely with enterprise data.',
      'Lack of governance, observability, and human-in-the-loop controls.',
    ],
    approach: [
      'Use-case prioritization focused on measurable ROI and feasibility.',
      'Secure integration with enterprise APIs and access controls.',
      'Human-in-the-loop validation and continuous monitoring.',
    ],
    capabilities: [
      'Intelligent Process Automation',
      'Enterprise AI & LLM Integration',
      'Document & Workflow Processing',
      'Predictive Analytics',
      'AI Governance & Evaluation',
    ],
    techStack: ['Python', 'LangChain', 'OpenAI / Gemini APIs', 'FastAPI', 'Vector Databases'],
    benefits: [
      'Reduced manual effort on repetitive operational tasks',
      'Faster information retrieval and decision support',
      'Governed, auditable AI deployments',
    ],
    relatedSlugs: ['data-engineering', 'digital-transformation', 'software-development'],
  },
  {
    id: 'enterprise-applications',
    slug: 'enterprise-applications',
    title: 'Enterprise Application Solutions',
    shortDescription:
      'Integrated enterprise platforms, ERP/CRM extensions, and internal portals tailored to complex workflows.',
    iconName: 'Layers',
    heroSubtitle:
      'Connecting core business systems into cohesive enterprise platforms.',
    introduction:
      'Growing enterprises need internal and customer-facing platforms that reflect their exact operational structure. We build and integrate enterprise applications that unify finance, HR, operations, and customer workflows.',
    challenges: [
      'Off-the-shelf software that does not fit specialized business processes.',
      'Disconnected enterprise systems requiring manual data re-entry.',
      'Complex role-based access and compliance requirements.',
    ],
    approach: [
      'Deep discovery of cross-departmental workflows and permissions.',
      'API-first integration with existing ERP, CRM, and identity systems.',
      'Modular, role-based interfaces designed for daily productivity.',
    ],
    capabilities: [
      'Custom Enterprise Portals',
      'ERP & CRM Integration',
      'Role-Based Access & Identity Integration',
      'Workflow & Approval Engines',
      'Reporting & Operational Dashboards',
    ],
    techStack: ['React', 'TypeScript', 'Node.js', 'Java', '.NET', 'REST/GraphQL', 'SSO/OAuth'],
    benefits: [
      'Unified operations across departments',
      'Elimination of manual data reconciliation',
      'Scalable internal platforms tailored to your organization',
    ],
    relatedSlugs: ['software-development', 'digital-transformation', 'it-consulting'],
  },
  {
    id: 'cybersecurity',
    slug: 'cybersecurity',
    title: 'Cybersecurity',
    shortDescription:
      'Security-first engineering, vulnerability assessments, and cloud hardening to protect enterprise assets.',
    iconName: 'Lock',
    heroSubtitle:
      'Building resilient systems with security embedded by design.',
    introduction:
      'Security is foundational to digital trust. We help organizations strengthen their application and cloud security posture through secure coding practices, architecture reviews, and proactive vulnerability management.',
    challenges: [
      'Expanding attack surfaces across cloud, APIs, and distributed applications.',
      'Security reviews happening too late in the development lifecycle.',
      'Managing identity, access, and data protection across environments.',
    ],
    approach: [
      'Security-by-design integrated into architecture and code reviews.',
      'Automated dependency, container, and static code scanning in CI/CD.',
      'Least-privilege access controls and encrypted data pipelines.',
    ],
    capabilities: [
      'Application Security & Code Reviews',
      'Cloud Security Posture Hardening',
      'Identity & Access Management (IAM)',
      'API Security & Authentication',
      'DevSecOps Pipeline Integration',
    ],
    techStack: ['OAuth 2.0 / OIDC', 'OWASP Standards', 'Cloud IAM', 'WAF', 'SAST / DAST'],
    benefits: [
      'Reduced exposure to common application and cloud vulnerabilities',
      'Stronger protection for sensitive business and customer data',
      'Security practices aligned with modern engineering velocity',
    ],
    relatedSlugs: ['cloud-solutions', 'quality-engineering', 'software-development'],
  },
  {
    id: 'medical-coding-billing',
    slug: 'medical-coding-billing',
    title: 'Medical Coding & Billing',
    shortDescription:
      'Accurate ICD-10, CPT, and HCPCS coding, claims management, and revenue cycle optimization for healthcare providers.',
    iconName: 'ShieldCheck',
    heroSubtitle:
      'Streamlining healthcare revenue cycles with compliant coding and end-to-end billing precision.',
    introduction:
      'Healthcare organizations depend on accurate medical coding and timely billing to maintain financial health and regulatory compliance. We provide specialized medical coding, claims submission, and denial management services that reduce rejections and accelerate reimbursements.',
    challenges: [
      'High claim denial rates caused by coding inaccuracies or incomplete documentation.',
      'Keeping pace with frequent updates to ICD-10, CPT, HCPCS, and payer-specific rules.',
      'Delayed reimbursements and administrative bottlenecks across the revenue cycle.',
    ],
    approach: [
      'Certified coding specialists reviewing clinical documentation for accuracy and completeness.',
      'Structured pre-submission claim scrubbing to catch errors before payer submission.',
      'Proactive denial analysis and appeals workflows to recover lost revenue.',
    ],
    capabilities: [
      'ICD-10-CM, CPT & HCPCS Medical Coding',
      'End-to-End Claims Submission & Scrubbing',
      'Denial Management & Appeals Processing',
      'Accounts Receivable (A/R) Follow-Up',
      'HIPAA-Compliant Revenue Cycle Audits',
    ],
    techStack: ['ICD-10-CM', 'CPT / HCPCS', 'HL7 / FHIR', 'EDI 837 / 835', 'EHR / RCM Platforms'],
    benefits: [
      'Higher first-pass claim acceptance rates',
      'Faster reimbursement cycles and improved cash flow',
      'Full compliance with HIPAA and payer regulations',
    ],
    relatedSlugs: ['data-analytics', 'enterprise-applications', 'cybersecurity'],
  },
];
