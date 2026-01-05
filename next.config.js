/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: true,
    serverComponentsExternalPackages: ['cheerio'],
  },
  webpack: (config, { isServer }) => {
    if (isServer) {
      // Mark cheerio and undici as externals to avoid bundling issues
      config.externals = config.externals || []
      if (Array.isArray(config.externals)) {
        config.externals.push('cheerio', 'undici')
      } else {
        config.externals = [config.externals, 'cheerio', 'undici']
      }
    }
    return config
  },
}

module.exports = nextConfig

