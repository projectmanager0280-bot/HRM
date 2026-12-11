import React from 'react';
import { WebsiteLayout } from '../layouts/WebsiteLayout';
import { TECH_CATEGORIES } from '../data/technologies';
import { Button } from '../components/common/Button';
import { usePageSEO } from '../utils/seo';

export const Expertise: React.FC = () => {
  usePageSEO({
    title: 'Our Expertise',
    description:
      'Explore Zulu Technologies technical expertise across Software Engineering, Cloud & DevOps, Quality Engineering, Data, AI, and Cybersecurity.',
    canonicalPath: '/expertise',
  });

  return (
    <WebsiteLayout>
      <section className="bg-zulu-dark text-white py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zulu-orange mb-3">
              Our Expertise
            </p>
            <h1 className="text-4xl sm:text-5xl font-bold leading-tight">
              Deep Technical Foundations Across the Modern Stack.
            </h1>
            <p className="mt-6 text-lg text-gray-300 leading-relaxed">
              We select proven, modern technologies that balance developer productivity, system
              reliability, and long-term maintainability.
            </p>
          </div>
        </div>
      </section>

      <section className="py-20 bg-zulu-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          {TECH_CATEGORIES.map((category) => (
            <div
              key={category.id}
              className="bg-white border border-gray-200 rounded-sm p-8"
            >
              <h2 className="text-xl font-bold text-zulu-navy">{category.name}</h2>
              <p className="mt-2 text-sm text-zulu-body leading-relaxed">
                {category.description}
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {category.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="text-xs font-semibold px-3 py-1.5 bg-zulu-light border border-gray-200 rounded-sm text-zulu-navy"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="py-20 bg-white border-t border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-zulu-navy">
            Need specialized engineering expertise?
          </h2>
          <p className="mt-4 text-base text-zulu-body">
            Connect with us to discuss your architecture and delivery requirements.
          </p>
          <div className="mt-8">
            <Button to="/contact" variant="primary" size="lg" showArrow>
              Talk to Our Experts
            </Button>
          </div>
        </div>
      </section>
    </WebsiteLayout>
  );
};
