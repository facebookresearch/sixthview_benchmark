// Copyright (c) Meta Platforms, Inc. and affiliates.
// SPDX-License-Identifier: CC-BY-NC-4.0
import React, {useEffect, useState} from 'react';
import useBrokenLinks from '@docusaurus/useBrokenLinks';
import useBaseUrl from '@docusaurus/useBaseUrl';
import results from './results.json';
import links from './links.json';
import '@fontsource/ibm-plex-sans/latin-400.css';
import '@fontsource/ibm-plex-sans/latin-500.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import '@fontsource/source-serif-4/latin-400.css';
import '@fontsource/source-serif-4/latin-500.css';
import './project.css';

const repo = 'https://github.com/facebookresearch/sixthview_benchmark';
const citation = `@InProceedings{Khosravi_2027_WACV,
  author    = {Khosravi, Pooya and Chang, Jen-Feng and Pramono, Fnu},
  title     = {SixthView: A Benchmark for Hidden-View Reconstruction and 3D Assembly Reasoning},
  booktitle = {Proceedings of the IEEE/CVF Winter Conference on Applications of Computer Vision (WACV)},
  year      = {2027}
}`;
const example = [
  ['+X', 'ABBB AB.B BBCB BBBB'],
  ['+Y', 'B.CC BCCC BCCC BBCC'],
  ['+Z', 'CCCB AACB AABB AAAA'],
  ['−Y', 'AA.A AAAA AAAB ABBB'],
  ['−Z', 'BBCC BBCC BBBB BBBA'],
  ['−X', 'CAAA C.AA CCCA CCBA'],
];
const groups = {
  geometry: [
    'Geometry',
    'One sheet',
    'Exact text',
    'How much does exact geometry help?',
    'All eight models solved more puzzles with exact text. Opus 5.6 and Gemini 4 Neon each solved 505 of 506.',
  ],
  format: [
    'Image format',
    'One sheet',
    'Separate images',
    'Does separating the images help?',
    'Opus 5.6 solved 186 grids from one sheet and 373 from separate images. Astra gained 211 correct grids on the same 380 puzzles.',
  ],
  effort: [
    'Effort',
    'Medium',
    'High',
    'Does more reasoning effort help?',
    'On single sheets, Astra gained 96 correct grids. Sol gained 68. The two settings refer to each model’s own effort controls.',
  ],
  size: [
    'Cube size',
    'One sheet',
    'Exact text',
    'How does accuracy vary with cube size?',
    'On the 169 largest puzzles, Sol led on sheets with 6 correct. Opus 5.6 and Neon each solved 168 with exact text. Piece count and occlusion also vary with size.',
  ],
};

function Animation({name, alt, label}) {
  const src = useBaseUrl(`/figures/${name}`);
  const [motion, setMotion] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const pref = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setMotion(!pref.matches);
    update();
    pref.addEventListener('change', update);
    return () => pref.removeEventListener('change', update);
  }, []);
  return (
    <figure className="sv-film">
      <div className="sv-stage">
        <img
          width="864"
          height="480"
          alt={alt}
          src={src + (motion && !failed ? '.gif' : '.png')}
          onError={() => setFailed(true)}
        />
      </div>
      <figcaption>
        <span>{label}</span>
        {!failed && (
          <button
            type="button"
            onClick={() => setMotion(!motion)}
            aria-label={`${motion ? 'Stop' : 'Play'} ${name} animation`}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <path fill="currentColor" d={motion ? 'M2 2h10v10H2z' : 'M3 1l10 6-10 6z'} />
            </svg>
            {motion ? 'Stop' : 'Play'}
          </button>
        )}
      </figcaption>
    </figure>
  );
}

function Puzzle() {
  const [show, reveal] = useState(false);
  return (
    <section id="example" className="sv-section">
      <div className="sv-lead">
        <div>
          <div className="sv-kicker">01 / Worked example</div>
          <h2>What’s on the sixth face?</h2>
        </div>
        <p>
          Five views constrain the assembly. The missing view asks for the first piece visible
          along each line of sight. A single wrong cell makes the whole grid incorrect.
        </p>
      </div>
      <div className="sv-faces">
        {example.map(([axis, grid], i) => {
          const hidden = i === 5 && !show;
          return (
            <figure key={axis}>
              <div
                className={'sv-face' + (i === 5 ? ' target' : '')}
                role="img"
                aria-label={`${axis} view: ${hidden ? 'hidden' : grid}`}
              >
                {hidden ? (
                  <span>?</span>
                ) : (
                  grid
                    .replaceAll(' ', '')
                    .split('')
                    .map((v, j) => (
                      <span
                        key={j}
                        className={
                          'sv-' +
                          (v === '.' ? 'hole' : v) +
                          (i === 2 && j % 4 === 2 ? ' inset' : '')
                        }
                      >
                        {v}
                      </span>
                    ))
                )}
              </div>
              <figcaption>{axis}</figcaption>
            </figure>
          );
        })}
      </div>
      <div className="sv-outcome">
        <p aria-live="polite" id="sv-answer">
          {show ? (
            <>
              <b>−X:</b> <code>CAAA / C.AA / CCCA / CCBA</code>. The dot in row 2 is a
              through-hole.
            </>
          ) : (
            'Letters identify pieces. Inset cells lie below the surface. A dot means the ray passes straight through.'
          )}
        </p>
        <button
          type="button"
          aria-controls="sv-answer"
          aria-expanded={show}
          onClick={() => reveal(!show)}
        >
          {show ? 'Hide answer' : 'Reveal answer'}
        </button>
      </div>
      <div className="sv-two">
        <Animation
          name="corners"
          label="Piece C · opposite corners"
          alt="The two cameras exchange views of piece C. The pale cube has local coordinates (0,2,3)."
        />
        <div>
          <h3>How does a picture become a shape?</h3>
          <p>
            Two opposite views show all six outer directions, yet a cube inside a piece can
            remain hidden. The text input lists every occupied cell and leaves the placement to
            the model.
          </p>
          <p>
            The orange piece has 18 voxels. Its highlighted cell is <mark>(0,2,3)</mark>,
            counting from zero at the minimum corner of its 4 × 3 × 4 box.
          </p>
          <details>
            <summary>See the 18 coordinates</summary>
            <pre>
              <code>{`(0,0,1) (0,1,0) (0,1,1)\n(0,2,0) (0,2,1) (0,2,2)\n(0,2,3) (1,0,1) (1,1,0)\n(1,1,1) (1,2,0) (1,2,1)\n(1,2,2) (1,2,3) (2,1,1)\n(2,2,1) (2,2,2) (3,1,1)`}</code>
            </pre>
          </details>
        </div>
      </div>
    </section>
  );
}

function Paper() {
  return (
    <section className="sv-section" id="paper">
      <div className="sv-kicker">02 / WACV 2027 paper</div>
      <h2>Which input changes the answer?</h2>
      <p>
        The paper compares one image sheet, separate views, exact text and separate views with
        text. The study certified 602 puzzles. The 552 with complete results yielded 19,872
        predictions across three models and four inputs, with three attempts per condition. All
        scores are exact-grid accuracy.
      </p>
      <div
        className="sv-scroll"
        tabIndex="0"
        role="region"
        aria-label="Paper accuracy by input"
      >
        <table>
          <thead>
            <tr>
              {['Model', 'One sheet', 'Separate images', 'Exact text', 'Images + text'].map(
                (h) => (
                  <th key={h} scope="col">
                    {h}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {[...results.paper]
              .sort((a, b) => b.scores[0] - a.scores[0])
              .map(({name, scores}) => (
                <tr key={name}>
                  <th scope="row">{name}</th>
                  {scores.map((s, i) => (
                    <td key={i} className={s === Math.max(...scores) ? 'best' : ''}>
                      {s.toFixed(1)}%
                    </td>
                  ))}
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      <p className="sv-note">
        Adding exact text to separate images raised accuracy by 19.7 to 63.0 percentage points.
        Adding images to text changed accuracy by at most 2.1 points.
      </p>
    </section>
  );
}

function FollowUp() {
  const [which, pick] = useState('geometry');
  const [size, band] = useState(2);
  const [counts, toggle] = useState(false);
  const {n, models} = which === 'size' ? results.size[size] : results[which];
  const [, left, right, question, caption] = groups[which];
  const pct = (v) => (v * 100) / n;
  const value = (v) => (counts ? v : `${pct(v).toFixed(1)}%`);
  return (
    <section className="sv-section" id="results">
      <div className="sv-kicker">03 / Follow-up · December 2026</div>
      <h2>How do newer models compare?</h2>
      <p>
        Each comparison uses one attempt per condition on the public release. Each row in a
        comparison uses exactly the same puzzles. The sample changes across questions.
      </p>
      <div className="sv-switch" role="group" aria-label="Comparison">
        {Object.entries(groups).map(([k, [title]]) => (
          <button type="button" key={k} aria-pressed={which === k} onClick={() => pick(k)}>
            {title}
          </button>
        ))}
      </div>
      <div className="sv-analysis">
        <div>
          <h3>{question}</h3>
          {which === 'size' && (
            <select
              aria-label="Cube edge length"
              onChange={(e) => band(Number(e.target.value))}
              value={size}
            >
              {['3 to 5', '6 to 7', '8 to 10'].map((t, i) => (
                <option key={t} value={i}>
                  {t} cells per edge
                </option>
              ))}
            </select>
          )}
          <p className="sv-note" aria-live="polite">
            {n} matched puzzles · {which === 'effort' ? 'Single image sheets' : 'Medium effort'}
          </p>
          <p>{caption}</p>
          <label>
            <input
              type="checkbox"
              checked={counts}
              onChange={(e) => toggle(e.target.checked)}
            />{' '}
            Show correct counts
          </label>
        </div>
        <div className="sv-comparison">
          <table aria-label={question}>
            <thead>
              <tr>
                <th scope="col">Model</th>
                <th scope="col">{left}</th>
                <th className="sv-track" aria-hidden="true">
                  0 to 100%
                </th>
                <th scope="col">{right}</th>
                <th scope="col">Δ pp</th>
              </tr>
            </thead>
            <tbody>
              {models.map(({name, scores: [a, b]}) => (
                <tr key={name} className={'sv-row ' + name.split(/[ -]/)[0]}>
                  <th scope="row">{name}</th>
                  <td>{value(a)}</td>
                  <td className="sv-track" aria-hidden="true">
                    <div>
                      <i style={{left: `${pct(a)}%`, width: `${pct(b - a)}%`}} />
                    </div>
                  </td>
                  <td>{value(b)}</td>
                  <td>
                    {b > a ? '+' : ''}
                    {pct(b - a).toFixed(1)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="sv-note">Change in percentage points, calculated before rounding.</p>
        </div>
      </div>
      <details className="sv-methods">
        <summary>How were puzzles matched?</summary>
        <p>
          The public release has 604 puzzles. For each question, we keep only puzzles with a
          score for every listed model in both conditions. Invalid tool use and missing inputs
          were excluded. Malformed answers after valid delivery counted as incorrect. The three
          size bands partition the 506 geometry puzzles.
        </p>
        <p>
          For image format, all five models attempted both inputs on all 604 puzzles. Astra had
          402 scorable separate-image trials after 188 tool and 14 delivery exclusions. Of
          these, 399 had a sheet score, and 380 had scores for all five models in both
          conditions. Image detail, wording and initial session context also varied. These are
          observed differences across input conditions.
        </p>
      </details>
    </section>
  );
}

export default function Project() {
  const checker = useBrokenLinks();
  for (const anchor of ['example', 'paper', 'results', 'download', 'citation'])
    checker.collectAnchor(anchor);
  const base = useBaseUrl('/');
  return (
    <div className="sv">
      <header className="sv-hero">
        <div>
          <div className="sv-kicker">Computer vision / WACV 2027</div>
          <h1>SixthView</h1>
          <p className="sv-title">
            A Benchmark for Hidden‑View Reconstruction and 3D Assembly Reasoning
          </p>
          <p className="sv-byline">
            Pooya Khosravi, Jen-Feng Chang, Fnu Pramono
            <br />
            <span>Equal contribution</span>
          </p>
          <nav aria-label="Publication resources">
            {links.map(({id, url, label}) => (
              <a href={url} key={id}>
                <img src={`${base}icons/${id}.svg`} width="24" height="24" alt="" />
                {label}
              </a>
            ))}
          </nav>
        </div>
        <Animation
          name="assembly"
          label="mb3-444 · assembly and hidden face"
          alt="Three interlocking pieces form a cube. Rotating it reveals the negative X face."
        />
      </header>
      <Puzzle />
      <Paper />
      <FollowUp />
      <section className="sv-section sv-data" id="download">
        <div>
          <div className="sv-kicker">04 / Public release</div>
          <h2>Run the benchmark</h2>
          <p>604 examples · 11,634 PNGs · Four input formats</p>
          <a href={repo + '#inputsjsonl'}>Data format and camera axes ↗</a>
        </div>
        <div>
          <pre>
            <code>{`git clone ${repo}.git\ncd sixthview_benchmark\npython scripts/check_benchmark.py`}</code>
          </pre>
          <p>
            Use Python 3.10 or newer. Join <code>inputs.jsonl</code> and{' '}
            <code>golden.jsonl</code> by <code>id</code>. Resolve image paths from{' '}
            <code>benchmark/</code> in the listed order. Compare the predicted rows with{' '}
            <code>answer_grid</code> exactly.
          </p>
        </div>
      </section>
      <section className="sv-section" id="citation">
        <div className="sv-cite">
          <h2>Citation</h2>
          <a href={base + 'sixthview.bib'} download>
            Download BibTeX ↓
          </a>
        </div>
        <pre>
          <code>{citation.trim()}</code>
        </pre>
        <div className="sv-foot">
          <a href={base + 'font-licenses.txt'}>Font licenses</a>
          {[
            ['Contributing', 'CONTRIBUTING.md'],
            ['Code of conduct', 'CODE_OF_CONDUCT.md'],
            ['CC BY-NC 4.0', 'LICENSE'],
          ].map(([title, path]) => (
            <a key={path} href={`${repo}/blob/main/${path}`}>
              {title}
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
