// Theme for the Turtle Data Labs demos: Astryx Neutral with the website's
// ledger-green accent, calmer heading weights, and light mode only so the
// demos match the paper-toned website they are embedded in.
import {defineTheme} from '@astryxdesign/core/theme';
import {neutralTheme} from '@astryxdesign/theme-neutral';

export const turtleTheme = defineTheme({
  extends: neutralTheme,
  name: 'turtle',
  typography: {
    heading: {
      family: 'Figtree',
      fallbacks: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
      weights: {1: 'medium', 2: 'medium', 3: 'semibold', 4: 'semibold'},
    },
  },
  tokens: {
    '--color-accent': ['#24634a', '#4fae84'],
    '--color-accent-muted': ['#e3ece4', '#1a2a22'],
    '--color-text-accent': ['#1d523d', '#7cc7a3'],
    '--color-icon-accent': ['#24634a', '#4fae84'],
    '--color-on-accent': ['#ffffff', '#0b1a13'],
  },
});
