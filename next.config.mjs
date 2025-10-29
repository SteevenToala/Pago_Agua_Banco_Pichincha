/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // Allow cross-origin requests from local network IPs
  allowedDevOrigins: [
    '192.168.100.254',
    '192.168.1.*',
    '192.168.0.*', 
    '10.0.0.*',
    'localhost',
  ],
}

export default nextConfig
