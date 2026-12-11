import React from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { WebsiteLayout } from '../layouts/WebsiteLayout';
import { INSIGHTS } from '../data/insights';
import { usePageSEO } from '../utils/seo';

export const ArticleDetail: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const article = INSIGHTS.find((a) => a.slug === slug);

  usePageSEO({
    title: article ? article.title : 'Insight',
    description: article ? article.excerpt : 'Zulu Technologies insight article.',
    canonicalPath: `/insights/${slug ?? ''}`,
  });

  if (!article) {
    return <Navigate to="/insights" replace />;
  }

  const related = INSIGHTS.filter((a) => article.relatedSlugs.includes(a.slug));

  return (
    <WebsiteLayout>
      <article className="bg-white">
        <header className="bg-zulu-dark text-white py-16 lg:py-24">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <Link
              to="/insights"
              className="inline-flex items-center gap-2 text-sm text-gray-300 hover:text-zulu-orange mb-8 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Insights</span>
            </Link>
            <div className="flex items-center gap-3 text-xs text-gray-300 mb-4">
              <span className="font-semibold text-zulu-orange uppercase tracking-wider">
                {article.category}
              </span>
              <span>&bull;</span>
              <span>{article.readTime}</span>
              <span>&bull;</span>
              <span>{article.publishedLabel}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight">
              {article.title}
            </h1>
            <p className="mt-5 text-lg text-gray-300 leading-relaxed">{article.excerpt}</p>
          </div>
        </header>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10">
          {article.sections.map((sec) => (
            <section key={sec.heading}>
              <h2 className="text-2xl font-bold text-zulu-navy">{sec.heading}</h2>
              <div className="mt-4 space-y-4">
                {sec.paragraphs.map((p, idx) => (
                  <p key={idx} className="text-base text-zulu-body leading-relaxed">
                    {p}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </article>

      {related.length > 0 && (
        <section className="py-16 bg-zulu-light border-t border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold text-zulu-navy mb-8">Related Insights</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {related.map((rel) => (
                <Link
                  key={rel.slug}
                  to={`/insights/${rel.slug}`}
                  className="group bg-white border border-gray-200 rounded-sm p-6 hover:border-zulu-orange/50 transition-all"
                >
                  <span className="text-xs font-semibold text-zulu-orange uppercase tracking-wider">
                    {rel.category}
                  </span>
                  <h3 className="mt-2 text-lg font-bold text-zulu-navy group-hover:text-zulu-orange transition-colors">
                    {rel.title}
                  </h3>
                  <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-zulu-navy group-hover:text-zulu-orange">
                    <span>Read Article</span>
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
