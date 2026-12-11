import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-zulu-dark text-gray-300 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <Link to="/" className="inline-block" aria-label="Zulu Technologies Home">
              <BrandLogo theme="dark" />
            </Link>
            <p className="text-sm leading-relaxed text-gray-400 max-w-sm">
              Zulu Technologies delivers enterprise software engineering, cloud modernization,
              quality engineering, and technology consulting for organizations navigating digital
              transformation.
            </p>
          </div>

          {/* Quick Navigation */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">Company</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/about" className="hover:text-zulu-orange transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/expertise" className="hover:text-zulu-orange transition-colors">
                  Our Expertise
                </Link>
              </li>
              <li>
                <Link to="/insights" className="hover:text-zulu-orange transition-colors">
                  Insights
                </Link>
              </li>
              <li>
                <Link to="/careers" className="hover:text-zulu-orange transition-colors">
                  Careers
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-zulu-orange transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-zulu-orange transition-colors">
                  Employee Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Services */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">Services</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/services/software-development" className="hover:text-zulu-orange transition-colors">
                  Software Development
                </Link>
              </li>
              <li>
                <Link to="/services/digital-transformation" className="hover:text-zulu-orange transition-colors">
                  Digital Transformation
                </Link>
              </li>
              <li>
                <Link to="/services/cloud-solutions" className="hover:text-zulu-orange transition-colors">
                  Cloud Solutions
                </Link>
              </li>
              <li>
                <Link to="/services/quality-engineering" className="hover:text-zulu-orange transition-colors">
                  Quality Engineering &amp; Testing
                </Link>
              </li>
              <li>
                <Link to="/services/ai-automation" className="hover:text-zulu-orange transition-colors">
                  AI &amp; Automation
                </Link>
              </li>
              <li>
                <Link to="/services" className="inline-flex items-center gap-1 text-zulu-orange hover:underline">
                  All Services <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Industries & Connect */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">Industries</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/industries" className="hover:text-zulu-orange transition-colors">
                  Banking &amp; Financial Services
                </Link>
              </li>
              <li>
                <Link to="/industries" className="hover:text-zulu-orange transition-colors">
                  Healthcare
                </Link>
              </li>
              <li>
                <Link to="/industries" className="hover:text-zulu-orange transition-colors">
                  Retail &amp; E-commerce
                </Link>
              </li>
              <li>
                <Link to="/industries" className="hover:text-zulu-orange transition-colors">
                  Manufacturing &amp; Education
                </Link>
              </li>
            </ul>
            <div className="pt-2">
              <Link
                to="/contact"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-white hover:text-zulu-orange transition-colors"
              >
                Start a Conversation <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-14 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-400">
          <p>&copy; {currentYear} Zulu Technologies. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link to="/privacy-policy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-white transition-colors">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
