import React from 'react';
import { WebsiteLayout } from '../layouts/WebsiteLayout';
import { usePageSEO } from '../utils/seo';

export const Terms: React.FC = () => {
  usePageSEO({
    title: 'Terms & Conditions',
    description: 'Terms and Conditions for using the Zulu Technologies website.',
    canonicalPath: '/terms',
  });

  return (
    <WebsiteLayout>
      <section className="bg-zulu-dark text-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl sm:text-4xl font-bold">Terms &amp; Conditions</h1>
        </div>
      </section>
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 text-sm text-zulu-body leading-relaxed">
          <p>
            By accessing and using the Zulu Technologies website, you agree to comply with these
            Terms &amp; Conditions.
          </p>
          <h2 className="text-lg font-bold text-zulu-navy">Intellectual Property</h2>
          <p>
            All content, branding, trademarks, and visual assets on this website belong to Zulu
            Technologies unless otherwise stated and may not be reproduced without permission.
          </p>
          <h2 className="text-lg font-bold text-zulu-navy">Informational Purpose</h2>
          <p>
            Content published on this website is provided for general informational purposes and
            does not constitute a binding service agreement.
          </p>
        </div>
      </section>
    </WebsiteLayout>
  );
};
