/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@videosdk.live/react-sdk", "@videosdk.live/js-sdk"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
      {
        protocol: "http",
        hostname: "**",
      },
    ],
  },
};

export default nextConfig;
