import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Layers, Sparkles } from 'lucide-react';
import { WebsiteLayout } from '../layouts/WebsiteLayout';
import { Button } from '../components/common/Button';
import { SectionHeader } from '../components/common/SectionHeader';
import { ServiceIcon } from '../components/common/ServiceIcon';
import { SERVICES } from '../data/services';
import { INDUSTRIES } from '../data/industries';
import { TECH_CATEGORIES } from '../data/technologies';
import { INSIGHTS } from '../data/insights';
import { usePageSEO } from '../utils/seo';

const VALUE_PROPS = [
  {
    title: 'Business-Focused Solutions',
    description:
      'Every architecture and engineering decision is anchored in measurable operational outcomes, not technology for its own sake.',
  },
  {
    title: 'Engineering Excellence',
    description:
      'Clean, modular codebases, peer-reviewed architectures, and disciplined technical standards built for long-term maintainability.',
  },
  {
    title: 'Scalable Technology',
    description:
      'Systems designed to grow with your organization—from initial launch through high-volume enterprise workloads.',
  },
  {
    title: 'Quality-Driven Delivery',
    description:
      'Automated testing, continuous integration, and rigorous validation embedded throughout the entire delivery lifecycle.',
  },
  {
    title: 'Collaborative Approach',
    description:
      'Transparent communication, shared ownership, and seamless alignment with your internal product and engineering teams.',
  },
];

const APPROACH_STEPS = [
  {
    step: '01',
    title: 'Understand',
    description: 'Align on business requirements, operational context, and measurable objectives.',
  },
  {
    step: '02',
    title: 'Strategize',
    description: 'Define the right technology architecture, delivery roadmap, and risk controls.',
  },
  {
    step: '03',
    title: 'Engineer',
    description: 'Design and develop modular, maintainable solutions with modern engineering practices.',
  },
  {
    step: '04',
    title: 'Validate',
    description: 'Test quality, security, performance, and reliability before every release.',
  },
  {
    step: '05',
    title: 'Evolve',
    description: 'Continuously improve, optimize, and scale systems as your business grows.',
  },
];

export const Home: React.FC = () => {
  usePageSEO({
    title: 'Enterprise IT Consulting & Digital Engineering',
    description:
      'At Zulu Technologies, we help businesses navigate the evolving digital landscape through intelligent technology solutions, modern engineering, and business-focused innovation.',
    canonicalPath: '/',
  });

  return (
    <WebsiteLayout transparentHero>
      {/* SECTION 1: HERO */}
      <section className="relative min-h-screen flex flex-col justify-between bg-[#080714] text-white overflow-hidden pt-28 pb-10">
        {/* Background Image & Balanced Gradient Overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src="/images/herosection.png"
            alt=""
            className="w-full h-full object-cover object-right opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#080714]/95 via-[#080714]/75 to-[#080714]/20" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080714]/90 via-transparent to-[#080714]/55" />
        </div>

        {/* Subtle Ambient Glow */}
        <div
          className="absolute -top-32 -left-32 w-[520px] h-[520px] rounded-full opacity-20 blur-3xl pointer-events-none"
          style={{ background: 'radial-gradient(circle, #F15B45 0%, #632A68 60%, transparent 100%)' }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex-1 flex items-center py-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="max-w-2xl"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-sm text-[11px] font-medium tracking-[0.14em] uppercase text-gray-200 mb-6">
              <Sparkles className="w-3.5 h-3.5 text-zulu-orange" />
              <span>Enterprise Technology &amp; Engineering</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.75rem] font-bold leading-[1.08] tracking-tight text-white">
              Technology That Moves{' '}
              <span className="text-gradient-zulu block sm:inline">Business Forward.</span>
            </h1>

            <p className="mt-6 text-base sm:text-lg text-gray-200/90 leading-relaxed max-w-xl font-normal">
              At Zulu Technologies, we help businesses navigate the evolving digital landscape
              through intelligent technology solutions, modern engineering and business-focused
              innovation.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Button to="/services" variant="primary" size="lg" showArrow>
                Explore Our Capabilities
              </Button>
              <Button to="/contact" variant="ghost-dark" size="lg">
                Talk to Our Experts
              </Button>
            </div>
          </motion.div>
        </div>

        {/* Bottom Capability Anchor Bar inside 100vh Hero */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 border-t border-white/15 pt-6">
            {[
              { label: 'Software Engineering', value: 'Enterprise-Grade Platforms' },
              { label: 'Cloud & DevOps', value: 'Resilient Architecture' },
              { label: 'Quality Engineering', value: 'Automated Delivery' },
              { label: 'AI & Automation', value: 'Intelligent Workflows' },
            ].map((item) => (
              <div
                key={item.label}
                className="px-4 py-3 rounded-sm bg-white/[0.04] border border-white/10 backdrop-blur-sm"
              >
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zulu-orange">
                  {item.label}
                </p>
                <p className="text-xs sm:text-sm font-medium text-gray-200 mt-1">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 2: INTRODUCTION */}
      <section className="py-20 lg:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-6"
            >
              <SectionHeader
                eyebrow="Who We Are"
                title="Building What's Next Through Technology."
                description="Technology should simplify complexity, accelerate execution, and create lasting competitive advantage. At Zulu Technologies, we combine disciplined software engineering, cloud architecture, and strategic consulting to help organizations modernize with confidence."
              />
              <p className="mt-4 text-base text-zulu-body leading-relaxed">
                From modernizing core enterprise platforms to embedding automated quality
                engineering and practical AI workflows, our teams focus on solutions that are
                resilient, maintainable, and aligned with real business priorities.
              </p>
              <div className="mt-8">
                <Button to="/about" variant="secondary" size="md" showArrow>
                  Discover Zulu Technologies
                </Button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-6"
            >
              <div className="relative bg-zulu-light border border-gray-200 rounded-sm p-8 sm:p-10 overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-zulu-gradient" />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {[
                    {
                      label: 'Architecture First',
                      text: 'Modular systems designed for clarity, security, and long-term evolution.',
                    },
                    {
                      label: 'Quality by Design',
                      text: 'Automated testing and continuous validation built into every sprint.',
                    },
                    {
                      label: 'Cloud & Data Ready',
                      text: 'Scalable infrastructure and governed data pipelines for modern enterprises.',
                    },
                    {
                      label: 'Transparent Delivery',
                      text: 'Clear milestones, open communication, and accountable engineering.',
                    },
                  ].map((item) => (
                    <div key={item.label} className="bg-white p-5 border border-gray-200/80 rounded-sm">
                      <div className="w-8 h-8 rounded-sm bg-zulu-gradient-subtle flex items-center justify-center mb-3">
                        <Layers className="w-4 h-4 text-zulu-orange" />
                      </div>
                      <h3 className="text-sm font-bold text-zulu-navy">{item.label}</h3>
                      <p className="mt-1.5 text-xs text-zulu-body leading-relaxed">{item.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION 3: CAPABILITIES */}
      <section className="py-20 lg:py-28 bg-zulu-light border-y border-gray-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
            <SectionHeader
              eyebrow="Our Capabilities"
              title="Technology Capabilities That Create Business Value."
              description="End-to-end engineering, cloud, quality, and advisory services tailored to modern enterprise needs."
            />
            <Button to="/services" variant="outline" size="md" showArrow className="shrink-0">
              View All Services
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {SERVICES.map((service, index) => (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.25) }}
              >
                <Link
                  to={`/services/${service.slug}`}
                  className="group block h-full bg-white border border-gray-200/90 rounded-sm p-7 hover:border-zulu-orange/50 hover:shadow-enterprise transition-all duration-300"
                >
                  <div className="w-11 h-11 rounded-sm bg-zulu-light border border-gray-200 flex items-center justify-center text-zulu-navy group-hover:bg-zulu-gradient group-hover:text-white group-hover:border-transparent transition-all duration-300">
                    <ServiceIcon name={service.iconName} className="w-5 h-5" />
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-zulu-navy group-hover:text-zulu-orange transition-colors">
                    {service.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-zulu-body leading-relaxed">
                    {service.shortDescription}
                  </p>
                  <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-zulu-navy group-hover:text-zulu-orange transition-colors">
                    <span>Learn More</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: WHY CHOOSE ZULU TECHNOLOGIES */}
      <section className="py-20 lg:py-28 bg-zulu-dark text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Why Zulu Technologies"
            title="Your Technology Journey. Our Commitment."
            description="We combine technical depth with business clarity so every initiative delivers lasting value."
            theme="dark"
            className="mb-14"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {VALUE_PROPS.map((prop, idx) => (
              <div
                key={prop.title}
                className="p-7 rounded-sm bg-white/[0.04] border border-white/10 hover:border-zulu-orange/40 transition-colors"
              >
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-xs font-bold tracking-widest text-zulu-orange">
                    0{idx + 1}
                  </span>
                  <div className="h-px flex-grow bg-white/10" />
                </div>
                <h3 className="text-lg font-bold text-white">{prop.title}</h3>
                <p className="mt-2.5 text-sm text-gray-300 leading-relaxed">{prop.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5: INDUSTRIES */}
      <section className="py-20 lg:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
            <SectionHeader
              eyebrow="Industries"
              title="Technology Across Industries."
              description="Applying domain-aware engineering and modernization across diverse enterprise sectors."
            />
            <Button to="/industries" variant="outline" size="md" showArrow className="shrink-0">
              Explore Industries
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {INDUSTRIES.map((industry) => (
              <div
                key={industry.id}
                className="p-6 border border-gray-200 rounded-sm bg-zulu-light/50 hover:bg-white hover:shadow-enterprise transition-all"
              >
                <h3 className="text-lg font-bold text-zulu-navy">{industry.name}</h3>
                <p className="mt-2 text-sm text-zulu-body leading-relaxed">{industry.summary}</p>
                <div className="mt-4 pt-4 border-t border-gray-200/80 flex flex-wrap gap-2">
                  {industry.relevantServices.slice(0, 2).map((srv) => (
                    <span
                      key={srv}
                      className="text-xs font-medium px-2.5 py-1 bg-white border border-gray-200 rounded-sm text-zulu-navy"
                    >
                      {srv}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6: OUR APPROACH */}
      <section className="py-20 lg:py-28 bg-zulu-light border-y border-gray-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Our Approach"
            title="From Vision to Value."
            description="A structured, transparent delivery methodology that reduces risk and accelerates outcomes."
            className="mb-14"
          />

          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            {APPROACH_STEPS.map((item, idx) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                className="bg-white border border-gray-200 rounded-sm p-6 relative"
              >
                <div className="text-2xl font-extrabold text-gradient-zulu">{item.step}</div>
                <h3 className="mt-3 text-lg font-bold text-zulu-navy">{item.title}</h3>
                <p className="mt-2 text-sm text-zulu-body leading-relaxed">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 7: TECHNOLOGY EXPERTISE */}
      <section className="py-20 lg:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
            <SectionHeader
              eyebrow="Technology Expertise"
              title="Modern Engineering Foundations."
              description="Proven frameworks, cloud platforms, and quality tools selected for reliability and performance."
            />
            <Button to="/expertise" variant="outline" size="md" showArrow className="shrink-0">
              View Our Expertise
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {TECH_CATEGORIES.map((cat) => (
              <div key={cat.id} className="p-6 border border-gray-200 rounded-sm bg-white">
                <h3 className="text-base font-bold text-zulu-navy">{cat.name}</h3>
                <p className="mt-1.5 text-xs text-zulu-body">{cat.description}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {cat.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="text-xs font-medium px-2.5 py-1 bg-zulu-light border border-gray-200/80 rounded-sm text-zulu-navy"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 8: INSIGHTS */}
      <section className="py-20 lg:py-28 bg-zulu-light border-t border-gray-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
            <SectionHeader
              eyebrow="Insights"
              title="Perspectives on Modern Technology."
              description="Editorial viewpoints on software engineering, cloud modernization, and enterprise transformation."
            />
            <Button to="/insights" variant="outline" size="md" showArrow className="shrink-0">
              All Insights
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {INSIGHTS.slice(0, 3).map((article) => (
              <Link
                key={article.slug}
                to={`/insights/${article.slug}`}
                className="group bg-white border border-gray-200 rounded-sm p-7 flex flex-col justify-between hover:border-zulu-orange/50 hover:shadow-enterprise transition-all"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-zulu-body mb-3">
                    <span className="font-semibold text-zulu-orange uppercase tracking-wider">
                      {article.category}
                    </span>
                    <span>{article.readTime}</span>
                  </div>
                  <h3 className="text-lg font-bold text-zulu-navy group-hover:text-zulu-orange transition-colors leading-snug">
                    {article.title}
                  </h3>
                  <p className="mt-3 text-sm text-zulu-body leading-relaxed">{article.excerpt}</p>
                </div>
                <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-zulu-navy group-hover:text-zulu-orange">
                  <span>Read Article</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 9: CAREERS CTA */}
      <section className="py-20 bg-white border-t border-gray-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-zulu-navy text-white rounded-sm p-8 sm:p-12 lg:p-14 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zulu-orange mb-3">
                Careers
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold leading-tight">
                Build Your Future With Zulu Technologies.
              </h2>
              <p className="mt-4 text-base text-gray-300 leading-relaxed">
                Be part of a collaborative environment where technology, creativity and continuous
                learning come together.
              </p>
            </div>
            <Button to="/careers" variant="primary" size="lg" showArrow className="shrink-0">
              Explore Opportunities
            </Button>
          </div>
        </div>
      </section>

      {/* SECTION 10: CONTACT CTA */}
      <section className="py-20 lg:py-24 bg-zulu-dark text-white relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 80% 50%, #F15B45 0%, #632A68 45%, transparent 75%)',
          }}
        />
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zulu-orange mb-3">
            Let&apos;s Connect
          </p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight">
            Let&apos;s Build Something Meaningful Together.
          </h2>
          <p className="mt-5 text-lg text-gray-300 leading-relaxed max-w-2xl mx-auto">
            Have a business challenge or technology idea? Let&apos;s discuss how we can move it
            forward.
          </p>
          <div className="mt-9 flex justify-center">
            <Button to="/contact" variant="primary" size="lg" showArrow>
              Start a Conversation
            </Button>
          </div>
        </div>
      </section>
    </WebsiteLayout>
  );
};
