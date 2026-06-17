/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  transpilePackages: ["three"],
  devIndicators: {
    buildActivity: false,
    buildActivityPosition: "bottom-left",
  },
};

export default nextConfig;
