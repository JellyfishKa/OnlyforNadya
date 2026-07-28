import { defineConfig } from 'vite';

// Репозиторий OnlyforNadya → сайт живёт по адресу jellyfishka.github.io/OnlyforNadya/
// Регистр важен: GitHub Pages различает OnlyforNadya и OnlyForNadya.
export default defineConfig({
  base: '/OnlyforNadya/',
  build: {
    target: 'es2020',
    assetsInlineLimit: 0,
  },
});
