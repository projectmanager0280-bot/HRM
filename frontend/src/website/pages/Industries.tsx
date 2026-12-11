import React from 'react';
import { WebsiteLayout } from '../layouts/WebsiteLayout';
import { INDUSTRIES } from '../data/industries';
import { Button } from '../components/common/Button';
import { usePageSEO } from '../utils/seo';

export const Industries: React.FC = () => {
  usePageSEO({
    title: 'Industries',
    description:
      'Discover how Zulu Technologies supports Banking, Healthcare, Retail, Manufacturing, Education, Travel, and IT organizations.',
    canonicalPath: '/industries',
  });

  return (
    <WebsiteLayout>
      <section className="bg-zulu-dark text-white py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zulu-orange mb-3">
              Industries We Serve
            </p>
            <h1 className="text-4xl sm:text-5xl font-bold leading-tight">
              Domain-Aware Technology Across Sectors.
            </h1>
            <p className="mt-6 text-lg text-gray-300 leading-relaxed">
              Every industry faces distinct regulatory, operational, and customer-experience
              demands. We tailor our engineering and consulting practices to fit your sector.
            </p>
          </div>
        </div>
      </section>

      <section className="py-20 bg-zulu-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {INDUSTRIES.map((industry) => (
            <div
              key={industry.id}
              className="bg-white border border-gray-200 rounded-sm p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8"
            >
              <div className="lg:col-span-5">
                <h2 className="text-2xl font-bold text-zulu-navy">{industry.name}</h2>
                <p className="mt-3 text-sm text-zulu-body leading-relaxed">{industry.summary}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {industry.relevantServices.map((srv) => (
                    <span
                      key={srv}
                      className="text-xs font-medium px-2.5 py-1 bg-zulu-light border border-gray-200 rounded-sm text-zulu-navy"
                    >
                      {srv}
                    </span>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-zulu-orange mb-3">
                    Industry Challenges
                  </h3>
                  <ul className="space-y-2 text-sm text-zulu-body">
                    {industry.challenges.map((c) => (
                      <li key={c} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-zulu-navy mt-2 shrink-0" />
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-zulu-orange mb-3">
                    Technology Opportunities
                  </h3>
                  <ul className="space-y-2 text-sm text-zulu-body">
                    {industry.opportunities.map((o) => (
                      <li key={o} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-zulu-orange mt-2 shrink-0" />
                        <span>{o}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="py-20 bg-white border-t border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-zulu-navy">
            Looking to modernize within your industry?
          </h2>
          <p className="mt-4 text-base text-zulu-body">
            Let&apos;s discuss your operational goals and technology roadmap.
          </p>
          <div className="mt-8">
            <Button to="/contact" variant="primary" size="lg" showArrow>
              Start a Conversation
            </Button>
          </div>
        </div>
      </section>
    </WebsiteLayout>
  );
};
