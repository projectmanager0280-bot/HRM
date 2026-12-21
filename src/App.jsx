import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import { routes } from './routes.js';

const value = (import.meta.env.VITE_LOGIN_URL || '/login').trim();
export const loginUrl = /[\\\s]/.test(value) ? '/login' :
  (/^\/(?!\/)/.test(value) || /^https:\/\/[^/@?#]+(?:\/|$)/i.test(value)) ? value : '/login';

export const normalizePath = pathname => {
  const clean = pathname.replace(/\/index\.html$/, '/');
  return clean === '/' ? '/' : clean.replace(/\/+$/, '') + '/';
};

function LoginHandoff() {
  return <section className="section"><div className="wrap">
    <p className="section-tag">EXISTING APPLICATION</p>
    <h1>Login isn’t connected in this copy</h1>
    <p>This website hands sign-in to your existing React app. No credentials are collected here.</p>
    <div className="actions"><a className="button outline" href="/">Return to Home</a></div>
  </div></section>;
}
export function getRoute(pathname) {
  const path = normalizePath(pathname);
  if (path === '/login/') return { Page: LoginHandoff, title: 'Login | Zulu Technologies', description: 'Login handoff' };
  return Object.hasOwn(routes, path) ? routes[path] : routes['/404/'];
}
export const getPageClass = pathname => {
  const path = normalizePath(pathname);
  return path === '/' ? 'home-reference' : path === '/contact/' ? 'inner-reference contact-page' : 'inner-reference';
};

export default function App({ pathname }) {
  const path = normalizePath(pathname);
  const { Page } = getRoute(path);
  return <>
    <a className="skip" href="#main">Skip to content</a>
    <Header isContact={path === '/contact/'} loginUrl={loginUrl} />
    <main id="main" tabIndex={-1}><Page /></main>
    <Footer />
  </>;
}
