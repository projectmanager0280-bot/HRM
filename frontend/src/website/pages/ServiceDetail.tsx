import React from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { WebsiteLayout } from '../layouts/WebsiteLayout';
import { SERVICES } from '../data/services';
import { ServiceIcon } from '../components/common/ServiceIcon';
import { Button } from '../components/common/Button';
import { usePageSEO } from '../utils/seo';

export const ServiceDetail: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const service = SERVICES.find((s) => s.slug === slug);

  usePageSEO({
    title: service ? service.title : 'Service',
    description: service ? service.shortDescription : 'Zulu Technologies enterprise service.',
    canonicalPath: `/services/${slug ?? ''}`,
  });

  if (!service) {
    return <Navigate to="/services" replace />;
  }

  const related = SERVICES.filter((s) => service.relatedSlugs.includes(s.slug));

  return (
    <WebsiteLayout>
      {/* Hero */}
      <section className="bg-zulu-dark text-white py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            to="/services"
            className="inline-flex items-center gap-2 text-sm text-gray-300 hover:text-zulu-orange mb-8 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Services</span>
          </Link>
          <div className="flex items-center gap-4 mb-5">
            <div className="w-12 h-12 rounded-sm bg-zulu-gradient flex items-center justify-center text-white">
              <ServiceIcon name={service.iconName} className="w-6 h-6" />
            </div>
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-zulu-orange">
              Service Capability
            </span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold leading-tight max-w-3xl">
            {service.title}
          </h1>
          <p className="mt-5 text-lg text-gray-300 max-w-2xl leading-relaxed">
            {service.heroSubtitle}
          </p>
        </div>
      </section>

      {/* Introduction */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7">
            <h2 className="text-2xl font-bold text-zulu-navy">Overview</h2>
            <p className="mt-4 text-base text-zulu-body leading-relaxed">{service.introduction}</p>

            <h3 className="mt-10 text-xl font-bold text-zulu-navy">Business Challenges We Address</h3>
            <ul className="mt-4 space-y-3">
              {service.challenges.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-zulu-body">
                  <span className="w-1.5 h-1.5 rounded-full bg-zulu-orange mt-2 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <h3 className="mt-10 text-xl font-bold text-zulu-navy">Our Solution Approach</h3>
            <ul className="mt-4 space-y-3">
              {service.approach.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-zulu-body">
                  <CheckCircle2 className="w-4 h-4 text-zulu-orange mt-0.5 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="p-7 bg-zulu-light border border-gray-200 rounded-sm">
              <h3 className="text-base font-bold text-zulu-navy">Key Capabilities</h3>
              <ul className="mt-4 space-y-2.5">
                {service.capabilities.map((cap) => (
                  <li key={cap} className="text-sm text-zulu-navy font-medium flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-zulu-purple" />
                    <span>{cap}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-7 bg-zulu-light border border-gray-200 rounded-sm">
              <h3 className="text-base font-bold text-zulu-navy">Technology Stack</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {service.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="text-xs font-medium px-2.5 py-1 bg-white border border-gray-200 rounded-sm text-zulu-navy"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-7 bg-zulu-navy text-white rounded-sm">
              <h3 className="text-base font-bold">Key Benefits</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-gray-300">
                {service.benefits.map((b) => (
                  <li key={b} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-zulu-orange mt-0.5 shrink-0" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-6">
                <Button to="/contact" variant="primary" size="md" className="w-full" showArrow>
                  Discuss This Service
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related Services */}
      {related.length > 0 && (
        <section className="py-16 bg-zulu-light border-t border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold text-zulu-navy mb-8">Related Capabilities</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((rel) => (
                <Link
                  key={rel.id}
                  to={`/services/${rel.slug}`}
                  className="group bg-white border border-gray-200 rounded-sm p-6 hover:border-zulu-orange/50 transition-all"
                >
                  <h3 className="text-base font-bold text-zulu-navy group-hover:text-zulu-orange transition-colors">
                    {rel.title}
                  </h3>
                  <p className="mt-2 text-xs text-zulu-body leading-relaxed">
                    {rel.shortDescription}
                  </p>
                  <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-zulu-navy group-hover:text-zulu-orange">
                    <span>Learn More</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </WebsiteLayout>
  );
};
