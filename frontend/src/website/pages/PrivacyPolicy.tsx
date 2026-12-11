import React from 'react';
import { WebsiteLayout } from '../layouts/WebsiteLayout';
import { usePageSEO } from '../utils/seo';

export const PrivacyPolicy: React.FC = () => {
  usePageSEO({
    title: 'Privacy Policy',
    description: 'Privacy Policy for Zulu Technologies.',
    canonicalPath: '/privacy-policy',
  });

  return (
    <WebsiteLayout>
      <section className="bg-zulu-dark text-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl sm:text-4xl font-bold">Privacy Policy</h1>
        </div>
      </section>
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 text-sm text-zulu-body leading-relaxed">
          <p>
            Zulu Technologies respects your privacy and is committed to protecting personal
            information shared through this website.
          </p>
          <h2 className="text-lg font-bold text-zulu-navy">Information We Collect</h2>
          <p>
            When you submit an inquiry through our contact form, we collect the details you
            provide—such as your name, business email, company name, phone number, and message—to
            respond to your request.
          </p>
          <h2 className="text-lg font-bold text-zulu-navy">How We Use Information</h2>
          <p>
            Information submitted is used solely to evaluate and respond to your business or
            technology inquiry. We do not sell personal information to third parties.
          </p>
        </div>
      </section>
    </WebsiteLayout>
  );
};
