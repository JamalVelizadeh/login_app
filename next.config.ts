const nextConfig = {
  reactStrictMode: false,
  async rewrites() {
    return [
      {
        source: "/mockServiceWorker.js",
        destination: "/mockServiceWorker.js",
      },
    ];
  },

  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
        crypto: false,
      };
    }

    return config;
  },
};

module.exports = nextConfig;
