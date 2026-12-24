import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { redirects } from './build/redirects';

export default defineConfig({ base: '/', plugins: [svelte(), redirects()] });
