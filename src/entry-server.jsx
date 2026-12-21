import { renderToString } from 'react-dom/server';
import App, { getPageClass, getRoute } from './App.jsx';
import { routes } from './routes.js';

export const publicPaths = Object.keys(routes);
export function render(pathname) {
  return {
    markup: renderToString(<App pathname={pathname} />),
    bodyClass: getPageClass(pathname),
    title: getRoute(pathname).title,
    description: getRoute(pathname).description,
  };
}
