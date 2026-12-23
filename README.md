# Cubic Poisson Geometry, Balanced-Cut Controllability Obstructions, and Stochastic Leaf Confinement in Asymmetric Network Dynamics

[![DOI](https://img.shields.io/badge/DOI-10.5281%2Fzenodo.25548846-blue.svg)](https://doi.org/10.5281/zenodo.25548846) · Originally published 2026-12-23 ([10.5281/zenodo.25548847](https://doi.org/10.5281/zenodo.25548847))

*Tavis Rudd · December 2026*

- [Manuscript (PDF)](https://tavisrudd.github.io/poisson-balance-control/main.pdf) · [LaTeX source](main.tex) · [Verification suite](verification/README.md)

## Overview

We develop the intrinsic cubic Poisson geometry, nonlinear controllability theory, stochastic leaf confinement, and symplectic integration of controlled and stochastic asymmetric pure-influence network dynamics,

$$\dot{X} = \mathrm{off}(X D(t) X) + L(t) X + X L(t) + \sum_{(i,j)\in S} u_{ij}(t)\, E_{ij},$$

on the $N = n(n-1)$-dimensional space $V$ of real $n \times n$ matrices with zero diagonal. We prove that the global cubic bivector $\Pi(X) = \frac{1}{2}\sum_{k=1}^n W_k(X)\wedge V_k(X)$ defines an anticommutator Poisson structure on $V$ whose involutive leaf distribution $\mathcal{D} = \mathrm{span}\lbrace V_i, W_i\rbrace$ generates an infinite-dimensional real Lie algebra for every $n \ge 3$ and foliates the Zariski-open locus $V^{\mathrm{reg}}$ into $2n$-dimensional symplectic leaves of codimension $n(n-3)$ for $n \ge 5$ (rank $6$ inside $7$-dimensional $\mathcal{D}$-leaves at $n = 4$). Consequently, arbitrary diagonal controls $(D(t), L(t))$ are trapped inside a maximal integral manifold of $\mathcal{D}$, every ratio of ordered balanced bipartition determinants avoiding a directed edge-control set $S$ is an exact global invariant for even $n = 2m$, and no single directed edge control can restore controllability for $n \ge 4$ (closing an involutive distribution $\mathcal{D}^{(i,j)}$ of rank at most $2n+4$, or $9$ at $n=4$). Under independent diagonal Brownian noise, both Stratonovich and Itô solutions remain confined to the initial regular leaf almost surely up to exit or explosion, whereas transverse off-diagonal noise breaks confinement immediately. Finally, separability of the canonical leaf Hamiltonian $H_A(\theta,\rho) = T(\rho) + U_A(\theta)$ yields explicit symmetric symplectic integrators in $2n$ variables conserving all Casimir ratios identically in exact arithmetic.

## Verification

All theorems are proved analytically in [main.tex](main.tex). Independent numerical checks and benchmarks are replayed in ~3 seconds via:

```sh
uv run --no-project --with numpy python3 verification/verify.py
```

## Build

```sh
make check
```

## AI assistance

This project was developed with extensive assistance from OpenAI Codex and Anthropic Claude. Under the author's direction, the systems assisted with proof exploration, literature research, exact computation, verification, and manuscript drafting and revision. The author checked the resulting arguments, computations, code, and cited sources, reviewed and edited all AI-assisted material, and assumes responsibility for all content.

## Citation

Tavis Rudd, *Cubic Poisson Geometry, Balanced-Cut Controllability Obstructions, and Stochastic Leaf Confinement in Asymmetric Network Dynamics*, December 2026. DOI: [10.5281/zenodo.25548846](https://doi.org/10.5281/zenodo.25548846).

## License

This work is licensed under [CC BY 4.0](LICENSE).
