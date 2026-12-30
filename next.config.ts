import type { NextConfig } from "next";
import { API_CONFIG } from "./src/config/api";

const BACKEND_ORIGIN = API_CONFIG.BACKEND_ORIGIN;

const isDev = process.env.NODE_ENV === "development";
const CSP = [
  "default-src 'self'",
  // Next.js React Refresh (HMR) requires unsafe-eval in development
  isDev ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'" : "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: https: ${BACKEND_ORIGIN}`,
  "font-src 'self' data:",
  `connect-src 'self' ${BACKEND_ORIGIN}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "standalone",
  typescript: {
    ignoreBuildErrors: false,
  },
  turbopack: {},
  // Disable webpack cache in dev to avoid ENOENT/rename errors (e.g. paths with spaces)
  webpack: (config, { dev }) => {
    if (dev) {
      config.cache = false;
    }
    return config;
  },
  async rewrites() {
    return [
      {
        source: "/uploads/:path*",
        destination: `${BACKEND_ORIGIN}/uploads/:path*`,
      },
      // API /api/v1/* is proxied via app/api/v1/[[...path]]/route.ts to forward
      // cookies and bodies (Next.js rewrites may not forward Cookie reliably).
    ];
  },
  // Addresses used in emails that have no page of their own.
  async redirects() {
    return [
      { source: "/invoices/:id/pay", destination: "/invoices/:id", permanent: false },
      { source: "/domains/:domain/renew", destination: "/domains/:domain", permanent: false },
      { source: "/client", destination: "/", permanent: false },
      { source: "/support", destination: "/tickets/new", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: CSP,
          },
          {
            key: "Access-Control-Allow-Origin",
            value: BACKEND_ORIGIN,
          },
          {
            key: "Access-Control-Allow-Methods",
            value: "GET,POST,PUT,PATCH,DELETE,OPTIONS",
          },
          {
            key: "Access-Control-Allow-Headers",
            value: "X-Requested-With, Content-Type, Authorization, X-CSRF-Token, X-Acting-As",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
