# Cubic Poisson Geometry, Balanced-Cut Controllability Obstructions, and Stochastic Leaf Confinement in Asymmetric Network Dynamics

[![DOI](https://img.shields.io/badge/DOI-10.5281%2Fzenodo.25548846-blue.svg)](https://doi.org/10.5281/zenodo.25548846) · Originally published 2026-12-23 ([10.5281/zenodo.25548847](https://doi.org/10.5281/zenodo.25548847))

*Tavis Rudd · December 2026*

- [Manuscript (PDF)](https://tavisrudd.github.io/poisson-balance-control/main.pdf) · [LaTeX source](main.tex) · [Verification suite](verification/README.md)

## Overview

We develop the intrinsic Poisson geometry, nonlinear controllability theory, stochastic leaf-confinement dichotomy, and explicit separable symplectic integration of controlled and stochastic asymmetric pure-influence structural balance dynamics,

$$\dot{X} = \mathrm{off}(X D(t) X) + L(t) X + X L(t) + \sum_{(i,j)\in S} u_{ij}(t)\, E_{ij},$$

on the $N = n(n-1)$-dimensional space $V$ of real $n \times n$ matrices with zero diagonal.

1. **Global anticommutator cubic Poisson structure:** We establish the exact coordinate and anticommutator trace bracket $\Pi(df, dg)(X) = \frac{1}{2}\mathrm{tr}(\mathrm{diag}(X\,df\,X)(X\,dg + dg\,X) - (f \leftrightarrow g))$, prove that $\mathrm{Lie}_{\mathbf{R}}\lbrace V_i, W_i\rbrace$ is infinite-dimensional for every $n \ge 3$ (contrasting with finite-dimensional matrix Riccati Lie–Hamilton systems), prove via an exact $\mathbb{Q}$-rank witness that $\mathrm{rank}\,\Pi = 6$ at $n = 4$, and verify numerically that projective bipartition-determinant ratios form a maximal local functionally independent set of $n(n-3)$ Casimirs at $n = 6, 8$ (and $5$ independent ratios of the $7$-dimensional distribution $\mathcal{D}$ at $n = 4$).
2. **Balanced-cut controllability obstructions and single-edge closure:** Arbitrary time-varying diagonal controls $(D(t), L(t))$ stay confined to a single leaf of $\mathcal{D}$ (dimension $2n$, codimension $n(n-3)$ for $n \ge 5$; dimension at most $7$, codimension at least $5$ at $n = 4$). For even $n = 2m$, every ratio of ordered balanced bipartition determinants avoiding a directed edge-control set $S$ is an exact global invariant, making $c(S) \le 1$ necessary for accessibility. Moreover, any single directed edge control $u(t)E_{ij}$ closes into an involutive distribution $\mathcal{D}^{(i,j)}$ of rank at most $2n+4$ (at most $9$ at $n=4$), proving analytically that one edge can never restore controllability for any $n \ge 4$. Numerically for $n \in \{4, 5, 6\}$, a directed Hamiltonian path ($n-1$ edges) or a single generic dense control $u(t)U$ restores full $N$-dimensional accessibility.
3. **Itô–Stratonovich leaf-confinement dichotomy:** Because $DV_k[V_k] = V_k$ and $DW_k[W_k] \equiv 0$, for $n \ge 5$ both Stratonovich and Itô independent diagonal noise preserve every regular $2n$-dimensional symplectic leaf almost surely up to exit from $V^{\mathrm{reg}}$ or explosion (at $n = 4$, they preserve the $7$-dimensional $\mathcal{D}$-leaves and $5$ determinant ratios, not the $6$-dimensional $\Pi$-leaves), whereas transverse off-diagonal noise breaks confinement.
4. **Explicit separable symplectic integration:** Because $H_A(\theta, \rho) = T(\rho) + U_A(\theta)$ is separable, explicit Störmer–Verlet and fourth-order Yoshida splitting in $2n$ variables require zero Newton iterations, preserve all Casimir ratios identically in exact arithmetic (observed $< 10^{-15}$ at $n = 6, T = 400$), and exhibit bounded oscillatory energy error over exponentially long times while iterates remain in a compact subset of a single connected component of $\Omega_A$.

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
