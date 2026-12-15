/** @type {import("next").NextConfig} */
const nextConfig = {
  // Keep the mobile Overview tab reachable during local walkthroughs.
  devIndicators: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "assets.coincap.io",
        pathname: "/assets/icons/**",
        search: "",
      },
      {
        protocol: "https",
        hostname: "coin-images.coingecko.com",
        pathname: "/coins/**",
      },
    ],
  },
};

export default nextConfig;
