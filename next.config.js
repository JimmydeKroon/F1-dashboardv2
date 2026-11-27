/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // News images come from the outlets' own CDNs, which vary per article.
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
};

module.exports = nextConfig;
