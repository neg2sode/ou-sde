// The contents page at the site root: one card per published chapter, each linking to its own page.
import './styles.css';
import './rewrite.css';
import { CHAPTERS } from './chapters';

document.getElementById('app')!.innerHTML = `
  <main class="contents">
    <header>
      <h1>From a Markov chain to <span style="white-space:nowrap">Fokker–Planck</span></h1>
      <p class="lede">An interactive walk on one running example: fifty balls, a line, and one random pick per step.</p>
      <p class="small muted">Best on a desktop or an iPad, with sound on.</p>
    </header>
    <ol class="chapters">
      ${CHAPTERS.map(c => `
        <li>
          <a class="raised chapter-card" href="./${c.n}/">
            <span class="ch-n mono">Chapter ${c.n}</span>
            <span class="ch-title">${c.title}</span>
            <span class="ch-about">${c.about}</span>
            <span class="ch-meta small muted">${c.screens} screens</span>
            <span class="ch-go">Start →</span>
          </a>
        </li>`).join('')}
    </ol>
    <p class="small muted">More chapters are on the way.</p>
  </main>`;
