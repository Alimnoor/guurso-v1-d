// import type { NextConfig } from "next";

// const nextConfig: NextConfig = {
//   /* config options here */
// };

// export default nextConfig;

/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    allowedDevOrigins: [
      'http://127.0.0.1:3000',
      'http://localhost:3000',
      'https://unludicrous-laciniate-cleora.ngrok-free.dev',
    ]
  }
};

module.exports = nextConfig;
