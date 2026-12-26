import type { NextConfig } from 'next';
// Plain files in ./out: no server to look after.
const config: NextConfig = { output: 'export', basePath: process.env.NEXT_PUBLIC_BASE_PATH || '', trailingSlash: true, images: { unoptimized: true } };
export default config;
