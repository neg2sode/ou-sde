// The chapters, as published. Each has its own page at /<n>/ (app/<n>/index.html),
// so a chapter can be shared on its own. Only titles live here: the contents page
// loads this without loading any screens.

export interface Chapter { n: number; title: string; about: string; screens: number }

export const CHAPTERS: Chapter[] = [
  {
    n: 0,
    title: 'Why Fokker–Planck',
    about: 'Where the walk is going. AI makes a picture by removing noise in small steps. Fifty balls moved at random can be run backwards in the same way, and with more and more balls they lead to the Ornstein–Uhlenbeck process and the Fokker–Planck equation.',
    screens: 4,
  },
  {
    n: 1,
    title: 'From one random pick to the binomial',
    about: 'Fifty balls, a line, one random pick per step. The count becomes a random variable, its distribution a row vector, each step a matrix multiplication; then the mean and variance worked out exactly, and why it all settles into a binomial.',
    screens: 16,
  },
  {
    n: 2,
    title: 'From steps to continuous time',
    about: 'The same fifty balls, but now a pick can come at any moment. The number of picks becomes Poisson, the matrix P becomes a matrix of rates Q, and the distribution follows a differential equation; solved exactly, it is a binomial at every time.',
    screens: 16,
  },
  {
    n: 3,
    title: 'More and more balls',
    about: 'What is left when the number of balls grows without end. Subtract the mean, divide by √N, and the count becomes a position x. One run follows the Ornstein–Uhlenbeck equation, all runs together the Fokker–Planck equation; solved exactly, the curve is a normal at every time.',
    screens: 13,
  },
  {
    n: 4,
    title: 'One question, every start',
    about: 'The same walk, asked the other way round. Instead of following one start forward, take one question about the end and answer it from every start at once, going backward. Steps, rates and position each have a backward equation beside the forward one, and the two meet anywhere with the same answer.',
    screens: 12,
  },
];

export const chapter = (n: number) => CHAPTERS.find(c => c.n === n);
