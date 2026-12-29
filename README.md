# thymus-sim

[**Open the thymus simulator**](https://inquilinekea.github.io/thymus-sim/)

Interactive, educational simulator of the thymus gland in a single HTML file (Canvas 2D, no dependencies). Open `thymus-simulator.html` in a browser.

**Preliminary, AI-assisted work; not peer reviewed.** The simulator and this
README were written by the Devin coding agent on 2026-12-25; apart from this disclosure, every commit that
carries content is the agent's. The human contribution was the specification.
See "Data grounding" below for what is taken from measurement and what is
generated.

Views:

- **Whole organ**: both lobes, capsule, septa, lobules, cortex, medulla, arteries, veins, lymphatics.
- **Lobule (live simulation)**: individual thymocytes passing beta-selection, positive selection and negative selection on a stromal mesh, with CD4 licensing of medullary epithelial cells and dendritic cells importing peripheral antigens.
- **After graduation**: naive CD4/CD8 cells, activation by dendritic cells in a lymph node, helper/killer effectors, memory.
- **FTUs: light-sheet view**: a simulated optical stack with each lobule outlined as a functional tissue unit.
- **Microunits**: eight animated close-ups (blood-thymus barrier, nurse cell, Hassall's corpuscle, ...).

## Build

```
python3 build.py
```

concatenates `src/` into `thymus-simulator.html`.

## Data grounding

This is a schematic teaching model, not a validated physiological simulator. The receptor model is a 20-bit toy and the tissue geometry is procedurally generated.

The FTU view is not a rendering of real microscopy. Its field size, depth and section spacing copy the metadata of HuBMAP dataset HBM675.SDNC.963; epithelial cell density and thymocyte-per-epithelial-cell ratios come from Hirakawa et al. 2018 (PMC6056470, mouse); the age-related medulla pattern follows Kousa et al. 2024 (PMC11362016, mouse) qualitatively. Lobule shapes, cortex thickness and fat fraction are generated.
