import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: '/api/workflows/:path*',
        destination: 'http://localhost:8080/api/workflows/:path*',
      },
      {
        source: '/api/executions/:path*',
        destination: 'http://localhost:8080/api/executions/:path*',
      },
      {
        source: '/api/agent-profiles/:path*',
        destination: 'http://localhost:8080/api/agent-profiles/:path*',
      },
      {
        source: '/api/knowledge-bases/:path*',
        destination: 'http://localhost:8080/api/knowledge-bases/:path*',
      },
      {
        source: '/api/tools/:path*',
        destination: 'http://localhost:8080/api/tools/:path*',
      },
      {
        source: '/api/mcp/:path*',
        destination: 'http://localhost:8080/api/mcp/:path*',
      },
      {
        source: '/api/memories/:path*',
        destination: 'http://localhost:8080/api/memories/:path*',
      },
      {
        source: '/api/conversations/:path*',
        destination: 'http://localhost:8080/api/conversations/:path*',
      },
      {
        source: '/api/playground/:path*',
        destination: 'http://localhost:8080/api/playground/:path*',
      },
      {
        source: '/api/auth/login',
        destination: 'http://localhost:8080/api/auth/login',
      },
      {
        source: '/api/auth/register',
        destination: 'http://localhost:8080/api/auth/register',
      },
    ]
  },
};

export default nextConfig;
