import withPWAInit from "@ducanh2912/next-pwa";

const pwa = withPWAInit({
  dest: "public",
  cacheOnFrontEndNav: true,
  register: true,
  skipWaiting: true,
  disable: process.env.DISABLE_PWA === "1",
  workboxOptions: {
    maximumFileSizeToCacheInBytes: 4_000_000,
  },
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
};

export default pwa(nextConfig);
