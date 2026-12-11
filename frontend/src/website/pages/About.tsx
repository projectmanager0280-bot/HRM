import React from 'react';
import { WebsiteLayout } from '../layouts/WebsiteLayout';
import { SectionHeader } from '../components/common/SectionHeader';
import { Button } from '../components/common/Button';
import { usePageSEO } from '../utils/seo';

const VALUES = [
  {
    title: 'Engineering Integrity',
    description: 'We write clean, maintainable code and recommend architectures we stand behind.',
  },
  {
    title: 'Client-Aligned Outcomes',
    description: 'Every technical decision is measured by the business clarity and value it creates.',
  },
  {
    title: 'Continuous Learning',
    description: 'Technology evolves rapidly; we invest in deep technical mastery and curiosity.',
  },
  {
    title: 'Accountable Collaboration',
    description: 'We work as an extension of your team with transparent communication.',
  },
];

export const About: React.FC = () => {
  usePageSEO({
    title: 'About Us',
    description:
      'Learn about Zulu Technologies—our vision, mission, values, and technology philosophy for enterprise digital transformation.',
    canonicalPath: '/about',
  });

  return (
    <WebsiteLayout>
      {/* Hero */}
      <section className="bg-zulu-dark text-white py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zulu-orange mb-3">
              About Zulu Technologies
            </p>
            <h1 className="text-4xl sm:text-5xl font-bold leading-tight">
              Engineering Clarity for Modern Enterprises.
            </h1>
            <p className="mt-6 text-lg text-gray-300 leading-relaxed">
              Zulu Technologies is a technology consulting and software engineering company focused
              on helping organizations build resilient, scalable, and business-aligned digital
              systems.
            </p>
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="p-8 sm:p-10 bg-zulu-light border border-gray-200 rounded-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zulu-orange mb-3">
              Our Vision
            </p>
            <h2 className="text-2xl font-bold text-zulu-navy">
              Empowering businesses through dependable, forward-looking technology.
            </h2>
            <p className="mt-4 text-base text-zulu-body leading-relaxed">
              We envision a landscape where organizations of every scale can adopt modern software,
              cloud, and data capabilities without unnecessary complexity or technical debt.
            </p>
          </div>
          <div className="p-8 sm:p-10 bg-zulu-light border border-gray-200 rounded-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zulu-orange mb-3">
              Our Mission
            </p>
            <h2 className="text-2xl font-bold text-zulu-navy">
              Delivering software and consulting with precision, quality, and purpose.
            </h2>
            <p className="mt-4 text-base text-zulu-body leading-relaxed">
              Our mission is to partner closely with business and technology leaders to design,
              engineer, and validate systems that solve real operational challenges.
            </p>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 bg-zulu-light border-y border-gray-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Our Values"
            title="Principles That Guide Every Engagement."
            className="mb-12"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {VALUES.map((val) => (
              <div key={val.title} className="bg-white p-7 border border-gray-200 rounded-sm">
                <h3 className="text-lg font-bold text-zulu-navy">{val.title}</h3>
                <p className="mt-2.5 text-sm text-zulu-body leading-relaxed">{val.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Technology Philosophy */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7">
            <SectionHeader
              eyebrow="Technology Philosophy"
              title="Pragmatic Architecture Over Hype."
              description="We believe great technology is measured by reliability, maintainability, and the speed at which it enables your business to adapt."
            />
            <p className="mt-4 text-base text-zulu-body leading-relaxed">
              Rather than chasing trends, we select proven, modern tools—combining clean modular
              code, automated quality engineering, and cloud-native practices to build systems that
              endure.
            </p>
          </div>
          <div className="lg:col-span-5 bg-zulu-navy text-white p-8 sm:p-10 rounded-sm">
            <h3 className="text-xl font-bold">Ready to discuss your roadmap?</h3>
            <p className="mt-3 text-sm text-gray-300 leading-relaxed">
              Connect with our team to explore how Zulu Technologies can support your upcoming
              initiatives.
            </p>
            <div className="mt-6">
              <Button to="/contact" variant="primary" size="md" showArrow>
                Start a Conversation
              </Button>
            </div>
          </div>
        </div>
      </section>
    </WebsiteLayout>
  );
};
