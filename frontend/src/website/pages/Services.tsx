import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { WebsiteLayout } from '../layouts/WebsiteLayout';
import { SERVICES } from '../data/services';
import { ServiceIcon } from '../components/common/ServiceIcon';
import { Button } from '../components/common/Button';
import { usePageSEO } from '../utils/seo';

export const Services: React.FC = () => {
  usePageSEO({
    title: 'Services',
    description:
      'Explore Zulu Technologies services: Software Development, Digital Transformation, Cloud Solutions, Quality Engineering, IT Consulting, Data, AI, and Cybersecurity.',
    canonicalPath: '/services',
  });

  return (
    <WebsiteLayout>
      <section className="bg-zulu-dark text-white py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zulu-orange mb-3">
              Our Services
            </p>
            <h1 className="text-4xl sm:text-5xl font-bold leading-tight">
              Enterprise Technology Capabilities Built for Impact.
            </h1>
            <p className="mt-6 text-lg text-gray-300 leading-relaxed">
              From custom software engineering and cloud modernization to quality assurance and IT
              consulting, we deliver end-to-end capabilities tailored to your business goals.
            </p>
          </div>
        </div>
      </section>

      <section className="py-20 bg-zulu-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {SERVICES.map((service) => (
              <Link
                key={service.id}
                to={`/services/${service.slug}`}
                className="group bg-white border border-gray-200 rounded-sm p-8 hover:border-zulu-orange/50 hover:shadow-enterprise transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="w-12 h-12 rounded-sm bg-zulu-light border border-gray-200 flex items-center justify-center text-zulu-navy group-hover:bg-zulu-gradient group-hover:text-white group-hover:border-transparent transition-all">
                    <ServiceIcon name={service.iconName} className="w-6 h-6" />
                  </div>
                  <h2 className="mt-6 text-xl font-bold text-zulu-navy group-hover:text-zulu-orange transition-colors">
                    {service.title}
                  </h2>
                  <p className="mt-3 text-sm text-zulu-body leading-relaxed">
                    {service.shortDescription}
                  </p>
                </div>
                <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-zulu-navy group-hover:text-zulu-orange">
                  <span>Explore Service</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-white border-t border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-zulu-navy">
            Not sure which capability fits your current challenge?
          </h2>
          <p className="mt-4 text-base text-zulu-body">
            Speak with our technology team to map out the right approach for your organization.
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
