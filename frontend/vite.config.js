export default {
  server: { proxy: { "/api": "http://127.0.0.1:8000" } },
  build: {
    rollupOptions: {
      onwarn(warn, defaultHandler) {
        if (warn.code !== "MODULE_LEVEL_DIRECTIVE") defaultHandler(warn);
      },
      output: {
        manualChunks: { charts: ["recharts"], motion: ["framer-motion"] },
      },
    },
  },
};
