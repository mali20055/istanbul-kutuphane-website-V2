/** @type {import('postcss-load-config').Config} */
// Tailwind 4 önekleri kendisi ekler (Lightning CSS): autoprefixer gerekmez (H26).
const config = {
  plugins: {
    '@tailwindcss/postcss': {},
  },
};

export default config;
