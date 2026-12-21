import type { Config } from 'tailwindcss';
const config: Config = { content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'], theme: { extend: { colors: { buttermilk: 'var(--buttermilk)', 'pastel-blue': 'var(--pastel-blue)', burgundy: 'var(--burgundy)' }, fontFamily: { editorial: ['var(--font-editorial)'], sans: ['var(--font-sans)'] } } }, plugins: [] };
export default config;
