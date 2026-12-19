export default {
  skipTrailingSlashRedirect: true,
  async rewrites() {
    return ["/", "/techdiary/", "/courses/", "/courses/fde-masterclass/"].map(
      (source) => ({ source, destination: source + "index.html" }),
    );
  },
  outputFileTracingIncludes: { "/learn/*": ["./course/**/*"] },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Cache-Control", value: "private, no-store" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "same-origin" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
    ];
  },
};
