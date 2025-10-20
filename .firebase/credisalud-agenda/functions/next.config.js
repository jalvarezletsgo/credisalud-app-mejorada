"use strict";

// next.config.js
var nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "firebasestorage.googleapis.com",
        port: "",
        pathname: "/v0/b/credisalud-agenda.firebasestorage.app/**"
      }
    ]
  }
};
module.exports = nextConfig;
