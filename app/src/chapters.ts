// The chapters, as published. Each has its own page at /<n>/ (app/<n>/index.html),
// so a chapter can be shared on its own. Only titles live here: the contents page
// loads this without loading any screens.

export interface Chapter { n: number; title: string; about: string; screens: number }

export const CHAPTERS: Chapter[] = [
  {
    n: 1,
    title: 'From one random pick to the binomial',
    about: 'Fifty balls, a line, one random pick per step. The count becomes a random variable, its distribution a row vector, each step a matrix multiplication; then the mean and variance worked out exactly, and why it all settles into a binomial.',
    screens: 16,
  },
];

export const chapter = (n: number) => CHAPTERS.find(c => c.n === n);
