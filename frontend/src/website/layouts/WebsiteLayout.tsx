import React from 'react';
import { Navbar } from '../components/navigation/Navbar';
import { Footer } from '../components/footer/Footer';

interface WebsiteLayoutProps {
  children: React.ReactNode;
  transparentHero?: boolean;
}

export const WebsiteLayout: React.FC<WebsiteLayoutProps> = ({
  children,
  transparentHero = false,
}) => {
  return (
    <div className="zulu-website min-h-screen flex flex-col bg-white text-zulu-body overflow-x-hidden selection:bg-zulu-orange/20 selection:text-zulu-navy">
      <Navbar transparentHero={transparentHero} />
      <main className={`flex-grow ${transparentHero ? '' : 'pt-20'}`}>{children}</main>
      <Footer />
    </div>
  );
};
