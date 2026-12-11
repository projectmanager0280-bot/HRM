import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { WebsiteLayout } from '../layouts/WebsiteLayout';
import { INSIGHTS } from '../data/insights';
import { usePageSEO } from '../utils/seo';

export const Insights: React.FC = () => {
  usePageSEO({
    title: 'Insights',
    description:
      'Read perspectives from Zulu Technologies on enterprise technology, software engineering, cloud modernization, and AI.',
    canonicalPath: '/insights',
  });

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = useMemo(() => {
    const cats = Array.from(new Set(INSIGHTS.map((a) => a.category)));
    return ['All', ...cats];
  }, []);

  const filtered = useMemo(() => {
    return INSIGHTS.filter((article) => {
      const matchesCat = selectedCategory === 'All' || article.category === selectedCategory;
      const matchesQuery =
        article.title.toLowerCase().includes(query.toLowerCase()) ||
        article.excerpt.toLowerCase().includes(query.toLowerCase());
      return matchesCat && matchesQuery;
    });
  }, [query, selectedCategory]);

  return (
    <WebsiteLayout>
      <section className="bg-zulu-dark text-white py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zulu-orange mb-3">
              Insights
            </p>
            <h1 className="text-4xl sm:text-5xl font-bold leading-tight">
              Perspectives on Modern Technology.
            </h1>
            <p className="mt-5 text-lg text-gray-300 leading-relaxed">
              Practical viewpoints on software architecture, cloud modernization, quality
              engineering, and enterprise digital transformation.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 bg-zulu-light min-h-[60vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Search & Filter Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-sm border transition-colors ${
                    selectedCategory === cat
                      ? 'bg-zulu-navy text-white border-zulu-navy'
                      : 'bg-white text-zulu-navy border-gray-200 hover:border-zulu-orange'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search insights..."
                aria-label="Search insights"
                className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-gray-200 rounded-sm focus:outline-none focus:border-zulu-orange"
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-sm p-12 text-center">
              <p className="text-base font-semibold text-zulu-navy">No matching articles found.</p>
              <p className="mt-1 text-sm text-zulu-body">
                Try clearing your search or selecting another category.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((article) => (
                <Link
                  key={article.slug}
                  to={`/insights/${article.slug}`}
                  className="group bg-white border border-gray-200 rounded-sm p-7 flex flex-col justify-between hover:border-zulu-orange/50 hover:shadow-enterprise transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-zulu-body mb-3">
                      <span className="font-semibold text-zulu-orange uppercase tracking-wider">
                        {article.category}
                      </span>
                      <span>{article.readTime}</span>
                    </div>
                    <h2 className="text-lg font-bold text-zulu-navy group-hover:text-zulu-orange transition-colors leading-snug">
                      {article.title}
                    </h2>
                    <p className="mt-3 text-sm text-zulu-body leading-relaxed">
                      {article.excerpt}
                    </p>
                  </div>
                  <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-zulu-navy group-hover:text-zulu-orange">
                    <span>Read Article</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </WebsiteLayout>
  );
};
