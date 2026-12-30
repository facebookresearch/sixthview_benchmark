# SixthView: A Benchmark for Hidden-View Reconstruction and 3D Assembly Reasoning

**WACV 2027** · Pooya Khosravi, Jen-Feng Chang, Fnu Pramono · Equal contribution

<a href="https://openaccess.thecvf.com/content/WACV2027/html/Khosravi_SixthView_A_Benchmark_for_Hidden-View_Reconstruction_and_3D_Assembly_Reasoning_WACV_2027_paper.html"><img src="website/static/icons/wacv.svg" width="21" height="21" align="absmiddle" alt=""> WACV Open Access</a> &nbsp; <a href="https://arxiv.org/abs/2611.23891"><img src="website/static/icons/arxiv.svg" width="21" height="21" align="absmiddle" alt=""> arXiv</a> &nbsp; <a href="https://huggingface.co/datasets/facebook/sixthview_benchmark"><img src="website/static/icons/hf.svg" width="21" height="21" align="absmiddle" alt=""> Hugging Face</a> &nbsp; <a href="https://www.youtube.com/watch?v=71pfOZlNIVs"><img src="website/static/icons/video.svg" width="21" height="21" align="absmiddle" alt=""> YouTube</a>

[**Explore the interactive project page**](https://facebookresearch.github.io/sixthview_benchmark/) · [Results](#results) · [Quick start](#usage) · [Citation](#citation)

**What does the sixth face look like?** A model gets five views of a cube and the shapes of its interlocking pieces. It must work out how they fit and predict the entire missing grid. One wrong cell makes the grid incorrect.

<p align="center"><img src="website/static/figures/assembly.gif" width="740" alt="Yellow, orange and blue pieces slide together into a 4 by 4 by 4 cube. The camera turns to the hidden face." /></p>

**Worked example · `mb3-444`.** The animation shows the solution. From the negative X side, the first piece on each line of sight gives the rows `CAAA`, `C.AA`, `CCCA`, `CCBA`. The dot marks a hole all the way through the cube. Models see a blank target in the input.

## Why compare images and coordinates?

A wrong grid could come from misreading a piece or placing it incorrectly. SixthView varies how it describes the same geometry while keeping the assembly task fixed. In the image conditions, two opposite corners expose six outer directions. Exact text lists every occupied cell in each piece’s local frame, leaving its placement for the model to infer.

<details>
<summary><b>Explore piece C from opposite corners</b></summary>

<img src="website/static/figures/corners.gif" width="620" alt="Two opposite views of the same orange piece rotate. The pale voxel marks local coordinate (0,2,3) whenever visible." />

Piece C contains 18 voxels in a 4 × 3 × 4 box. The highlighted voxel is `(0,2,3)`, counting from zero at the minimum corner of that box. The two images may still conceal interior occupancy.

</details>

## Results

### WACV paper

The study certified 602 puzzles. The comparison below uses the 552 with all trials available: three models, four inputs and three attempts per input, for **19,872 scored predictions**. Values are exact-grid accuracy.

| Model | One sheet | Separate images | Exact text | Images + text |
|:--|--:|--:|--:|--:|
| Gemini 3.7 Flash | 11.9% | 22.4% | 77.7% | 79.8% |
| Claude Opus 4.8 | 11.4% | 22.4% | 85.6% | 85.4% |
| GPT-5.5 | 6.8% | 13.5% | 33.6% | 33.2% |

Adding exact text to separate images raised accuracy by **19.7 to 63.0 percentage points**. Adding images to exact text changed accuracy by at most 2.1 points.

### Follow-up evaluations · December 2026

These are new, single-attempt comparisons on the 604-puzzle public release. Each table includes only puzzles scored for every listed model in both conditions. Compare rows within a table. The cohorts and trial counts differ from those in the paper.

#### How much does exact geometry help?

506 matched puzzles · medium effort.

| Model | One sheet | Exact text | Change (pp) |
|:--|--:|--:|--:|
| Claude Opus 5.6 | 51.6% | 99.8% | +48.2 |
| GPT-6.2 Sol | 40.5% | 94.3% | +53.8 |
| Gemini 4 Neon | 26.3% | 99.8% | +73.5 |
| Claude Sonnet 5.6 | 22.5% | 87.2% | +64.6 |
| GPT-6.3 Astra | 19.4% | 87.5% | +68.2 |
| Claude Opus 5.5 | 14.2% | 97.2% | +83.0 |
| Claude Sonnet 5.5 | 9.7% | 59.5% | +49.8 |
| GPT-6.0 Luna | 4.9% | 29.2% | +24.3 |

#### Does separating the images help?

380 matched puzzles · medium effort.

| Model | One sheet | Separate images | Change (pp) |
|:--|--:|--:|--:|
| Claude Opus 5.6 | 48.9% | 98.2% | +49.2 |
| GPT-6.2 Sol | 40.8% | 82.1% | +41.3 |
| GPT-6.3 Astra | 19.2% | 74.7% | +55.5 |
| Claude Opus 5.5 | 14.5% | 28.9% | +14.5 |
| Claude Sonnet 5.5 | 10.3% | 17.9% | +7.6 |

All five models attempted each format on 604 puzzles. Invalid tool use or incomplete image delivery prevented scoring on some puzzles, including 202 separate-image trials for Astra. Image detail, wording and initial session context also varied between formats. The comparison describes the full input conditions.

#### Does higher reasoning effort help on sheets?

550 matched puzzles · same input, two effort settings.

| Model | Medium | High | Change (pp) |
|:--|--:|--:|--:|
| Claude Opus 5.6 | 49.5% | 52.7% | +3.3 |
| GPT-6.2 Sol | 39.6% | 52.0% | +12.4 |
| GPT-6.3 Astra | 18.5% | 36.0% | +17.5 |
| Claude Opus 5.5 | 12.9% | 16.2% | +3.3 |
| GPT-6.0 Luna | 4.4% | 7.8% | +3.5 |

Changes use unrounded counts. [Explore results by cube size](https://facebookresearch.github.io/sixthview_benchmark/#results) or [inspect the aggregate counts](website/src/results.json). The paper section of the JSON contains percentages; follow-up sections contain correct-grid counts and denominators.

## Public release

| file | rows | what |
|---|---|---|
| `benchmark/inputs.jsonl` | 604 | the exact model input for every arm, keyed by `id` |
| `benchmark/golden.jsonl` | 604 | the real 3D structure and the expected model output, keyed by `id` |
| `benchmark/images/<id>/` | 11,634 PNGs | every image referenced by `inputs.jsonl` |

## Usage

Clone this repository to download the benchmark:

```bash
git clone https://github.com/facebookresearch/sixthview_benchmark.git
cd sixthview_benchmark
python scripts/check_benchmark.py
```

Read `benchmark/inputs.jsonl` and resolve its image paths relative to `benchmark/`.
Join examples with `benchmark/golden.jsonl` by `id` for evaluation.

## inputs.jsonl

```
id, n, k, level, held_out
arms: {
  arm1: {arm_name: "text",                   prompt_text, images: []}
  arm2: {arm_name: "multiple images",        prompt_text, images: [6 faces + 2 renders per piece]}
  arm3: {arm_name: "text + multiple images", prompt_text, images: [same as arm2]}
  arm4: {arm_name: "single image",           prompt_text, images: [merged sheet]}
}
```

`prompt_text` is byte-identical to what was sent (`prompt_sha` is included for
verification). Images are sent in the listed order; paths are relative to
`benchmark/`. The held-out face image is the `PREDICT THIS` placeholder. The target grid is withheld from the model.

## golden.jsonl

| field | |
|---|---|
| `structure_3d` | the real internal structure, an n×n×n array indexed **`[z][y][x]`**, z = 0 at the bottom. Each cell is the letter of the piece occupying it, or `"."` for empty. |
| `pieces` | the same structure per piece: `{letter: [[x, y, z], ...]}` in block coordinates |
| `held_out` | which face is withheld (`+X -X +Y -Y +Z -Z`); the camera sits on that side and looks inward |
| `answer_grid` | the withheld face: list of n strings, top row first, leftmost character first. Letter = first piece the ray meets, `"."` = see-through. |
| `expected_output` | the output we expect from the model, i.e. the JSON object the prompt asks for. The prompt also asks for a free-text `"reason"` key, which is recorded but not scored. Scoring is an exact match on `answer`. |
| `majority_baseline`, `opposite_baseline` | cell accuracy from always guessing the most common letter, and from mirroring the opposite face |

Screen axes of each face (right, up): `+X`(+Y,+Z) `-X`(-Y,+Z) `+Y`(-X,+Z)
`-Y`(+X,+Z) `+Z`(+X,+Y) `-Z`(-X,+Y). Ray-casting `structure_3d` from `held_out`
with these axes reproduces `answer_grid` exactly. This was checked on all 604 rows.

## Validation

With Python 3.10 or newer, run:

```bash
python scripts/check_benchmark.py
```

The check verifies example IDs, prompt hashes, image references, PNG headers,
piece coordinates, and answers computed from the 3D structures. GitHub Actions
runs this check on pushes and pull requests.

## Documentation

The documentation site is at
https://facebookresearch.github.io/sixthview_benchmark/.
To build it locally with Node.js 22 or newer:

```bash
cd website
npm ci
npm run build
```

CI validates the benchmark and builds the site. The separate **Documentation
Pages** workflow deploys after CI succeeds on `main`.

The animations use the public example above. To regenerate them with Python 3.10+ and Pillow installed, run `python website/scripts/render_figures.py` from the repository root.

## Citation

```bibtex
@InProceedings{Khosravi_2027_WACV,
  author    = {Khosravi, Pooya and Chang, Jen-Feng and Pramono, Fnu},
  title     = {SixthView: A Benchmark for Hidden-View Reconstruction and 3D Assembly Reasoning},
  booktitle = {Proceedings of the IEEE/CVF Winter Conference on Applications of Computer Vision (WACV)},
  year      = {2027}
}
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
Release changes are recorded in [CHANGELOG.md](CHANGELOG.md).

## License

Copyright (c) Meta Platforms, Inc. and affiliates.

This repository, including the benchmark data, images, documentation, and
validation script, is licensed under the
[Creative Commons Attribution-NonCommercial 4.0 International license
(CC BY-NC 4.0)](https://creativecommons.org/licenses/by-nc/4.0/).
You may share and adapt the material for noncommercial purposes with appropriate
attribution and an indication of changes. Commercial use is not permitted under
this license. See [LICENSE](LICENSE) for the full terms.
