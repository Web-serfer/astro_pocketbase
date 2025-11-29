// @ts-check
import { defineConfig } from 'astro/config';
import node from '@astrojs/node';
import tailwindcss from '@tailwindcss/vite';
import icon from 'astro-icon';

export default defineConfig({
    integrations: [icon()],
    vite: {
        plugins: [tailwindcss()],
    },
    output: 'server',
    adapter: node({ mode: 'standalone' }),
});