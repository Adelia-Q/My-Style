import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  webpack(config: any) {
    config.experiments = {
      ...config.experiments,
      asyncWebAssembly: true,
      layers: true,
    }
    return config
  },
}

export default nextConfig
