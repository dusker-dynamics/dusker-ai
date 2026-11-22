/** @type {import("next").NextConfig} */
const nextConfig = {
  // PDF resumes allow 5 MiB; reserve room for multipart headers.
  experimental: { serverActions: { bodySizeLimit: "6mb" } },
};

export default nextConfig;
