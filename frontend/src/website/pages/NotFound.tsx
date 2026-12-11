import React from 'react';
import { WebsiteLayout } from '../layouts/WebsiteLayout';
import { Button } from '../components/common/Button';
import { usePageSEO } from '../utils/seo';

export const NotFound: React.FC = () => {
  usePageSEO({
    title: 'Page Not Found',
    description: 'The requested page could not be found.',
    canonicalPath: '/404',
  });

  return (
    <WebsiteLayout>
      <section className="py-28 bg-zulu-light text-center">
        <div className="max-w-xl mx-auto px-4">
          <p className="text-sm font-bold uppercase tracking-widest text-zulu-orange">404</p>
          <h1 className="mt-3 text-4xl font-bold text-zulu-navy">Page Not Found</h1>
          <p className="mt-4 text-base text-zulu-body">
            The page you are looking for may have been moved or does not exist.
          </p>
          <div className="mt-8">
            <Button to="/" variant="primary" size="md" showArrow>
              Return Home
            </Button>
          </div>
        </div>
      </section>
    </WebsiteLayout>
  );
};
