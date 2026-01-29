/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        heading: ['"Cormorant Garamond"', 'serif'],
        body: ['Manrope', 'sans-serif'],
      },
      colors: {
        primary: {
          DEFAULT: "#4A6741",
          50: "#F4F7F3",
          100: "#E6EDE5",
          200: "#C9D9C7",
          300: "#A3C0A0",
          400: "#7DA679",
          500: "#4A6741",
          600: "#3A5234",
          700: "#2C3E28",
          800: "#202D1D",
          900: "#151E13",
          foreground: "#F4F7F3",
        },
        secondary: {
          DEFAULT: "#D4A373",
          50: "#FAF6F2",
          100: "#F4EBE3",
          200: "#EAD5C2",
          300: "#DFBEA1",
          400: "#D4A373",
          500: "#B88655",
          600: "#966D45",
          700: "#755436",
          800: "#543C27",
          900: "#332417",
          foreground: "#F4F7F3",
        },
        neutral: {
          DEFAULT: "#F9F7F2",
          50: "#F9F7F2",
          100: "#F2EFE9",
          200: "#E6E2D8",
          300: "#D9D4C7",
          400: "#BFB9A8",
          500: "#A69F8A",
          600: "#8C8570",
          700: "#736C59",
          800: "#595342",
          900: "#403B2E",
        },
        accent: {
          DEFAULT: "#A8C3C9",
          foreground: "#1A2E33",
        },
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      boxShadow: {
        soft: "0 8px 30px rgb(0,0,0,0.04)",
      },
    },
  },
  plugins: [],
}
