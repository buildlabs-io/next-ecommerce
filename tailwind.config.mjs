/** @type {import('tailwindcss').Config} */
const config = {
  theme: {
    extend: {
      typography: () => ({
        DEFAULT: {
          css: [
            {
              // Width comes from the layout or the component, never from prose.
              maxWidth: "none",
              "--tw-prose-body": "var(--foreground)",
              "--tw-prose-headings": "var(--foreground)",
              // Dark mode too: the theme sets every color.
              "--tw-prose-invert-headings": "var(--foreground)",
              "--tw-prose-invert-bold": "var(--foreground)",
              "--tw-prose-invert-links": "var(--foreground)",
              h1: {
                fontWeight: 700,
                letterSpacing: "-0.02em",
                lineHeight: 1.1,
                marginBottom: "0.35em",
                textWrap: "balance",
              },
            },
          ],
        },
        md: {
          css: [
            {
              h1: {
                fontSize: "3.5rem",
              },
              h2: {
                fontSize: "1.5rem",
              },
            },
          ],
        },
      }),
    },
  },
};

export default config;
