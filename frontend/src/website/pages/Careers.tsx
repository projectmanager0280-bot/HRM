import React from 'react';
import { WebsiteLayout } from '../layouts/WebsiteLayout';
import { SectionHeader } from '../components/common/SectionHeader';
import { Button } from '../components/common/Button';
import { usePageSEO } from '../utils/seo';

const PILLARS = [
  {
    title: 'Collaborative Culture',
    description:
      'Work alongside engineers, architects, and consultants who value clarity, respect, and shared ownership.',
  },
  {
    title: 'Continuous Learning',
    description:
      'Stay sharp with exposure to modern cloud, software engineering, and quality automation practices.',
  },
  {
    title: 'Meaningful Engineering',
    description:
      'Contribute to enterprise platforms and digital transformation initiatives that solve real operational problems.',
  },
];

export const Careers: React.FC = () => {
  usePageSEO({
    title: 'Careers',
    description:
      'Explore life at Zulu Technologies, our engineering culture, and how to connect with our talent team.',
    canonicalPath: '/careers',
  });

  return (
    <WebsiteLayout>
      <section className="bg-zulu-dark text-white py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zulu-orange mb-3">
              Careers
            </p>
            <h1 className="text-4xl sm:text-5xl font-bold leading-tight">
              Build Your Future With Zulu Technologies.
            </h1>
            <p className="mt-6 text-lg text-gray-300 leading-relaxed">
              Be part of a collaborative environment where technology, creativity, and continuous
              learning come together.
            </p>
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Life at Zulu Technologies"
            title="Why Build Your Career With Us."
            className="mb-12"
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PILLARS.map((p) => (
              <div key={p.title} className="p-8 bg-zulu-light border border-gray-200 rounded-sm">
                <h3 className="text-lg font-bold text-zulu-navy">{p.title}</h3>
                <p className="mt-3 text-sm text-zulu-body leading-relaxed">{p.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-zulu-light border-t border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-zulu-navy">Open Opportunities</h2>
          <p className="mt-4 text-base text-zulu-body leading-relaxed">
            Approved role openings will be published here as they become available. If you would
            like to express interest in future engineering, QA, cloud, or consulting roles, please
            reach out through our contact page.
          </p>
          <div className="mt-8">
            <Button to="/contact" variant="primary" size="lg" showArrow>
              Connect With Us
            </Button>
          </div>
        </div>
      </section>
    </WebsiteLayout>
  );
};
