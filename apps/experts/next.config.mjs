/** @type {import("next").NextConfig} */
const nextConfig = {
  // 4 MiB PDFs plus 256 KiB multipart overhead; below Vercel's 4.5 MB ingress cap.
  experimental: { serverActions: { bodySizeLimit: "4352kb" } },
};

export default nextConfig;
