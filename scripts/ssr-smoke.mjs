/**
 * SSR smoke test: loads the real app through Vite's module pipeline and
 * renderToString()s every route. Catches module-init crashes and render-time
 * exceptions that a browser-only SPA fallback (always HTTP 200) would hide.
 *
 * Run: node scripts/ssr-smoke.mjs
 */
import { createServer } from 'vite';
import { renderToString } from 'react-dom/server';
import React from 'react';
import { StaticRouter } from 'react-router-dom/server.js';

const routes = [
  '/',
  '/about',
  '/products',
  '/shop',
  '/products?category=centrifugal-pumps',
  '/products/pumps-centrifugal-pumps',
  '/products/diesel-generators',
  '/products/air-compressors',
  '/products/generators-diesel-generators',
  '/products/industrial-spare-parts-bearings',
  '/products/centrifugal-pumps', // legacy sourcing profile
  '/products/does-not-exist',
  '/services',
  '/projects',
  '/quotation',
  '/quotation?product=pumps-centrifugal-pumps',
  '/advisor',
  '/research',
  '/contact',
  '/privacy',
  '/terms',
  '/nope',
];

const vite = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
});

let failures = 0;
const check = (label, element) => {
  try {
    const html = renderToString(element);
    if (!html || html.length < 200) throw new Error(`suspiciously short output (${html.length} chars)`);
    console.log(`OK   ${label}  (${html.length} chars)`);
  } catch (err) {
    failures += 1;
    console.log(`FAIL ${label}\n     ${err && err.stack ? err.stack.split('\n').slice(0, 4).join('\n     ') : err}`);
  }
};

try {
  const { default: App } = await vite.ssrLoadModule('/src/App.tsx');
  // Lazy routes only render their Suspense fallback under SSR — render them directly.
  const { default: EquipmentAdvisor } = await vite.ssrLoadModule('/src/pages/EquipmentAdvisor.tsx');
  const { default: ProductResearchDashboard } = await vite.ssrLoadModule('/src/pages/ProductResearchDashboard.tsx');
  for (const path of routes) {
    check(
      path,
      React.createElement(StaticRouter, { location: path }, React.createElement(App)),
    );
  }
  for (const [path, Page] of [
    ['/advisor', EquipmentAdvisor],
    ['/research', ProductResearchDashboard],
  ]) {
    check(
      `${path} (direct)`,
      React.createElement(StaticRouter, { location: path }, React.createElement(Page)),
    );
  }
} finally {
  await vite.close();
}

console.log(failures === 0 ? '\nAll routes rendered.' : `\n${failures} route(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
