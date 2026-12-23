# Verification Suite

This directory contains the self-contained computational verification suite for
*Cubic Poisson Geometry, Balanced-Cut Controllability Obstructions, and
Stochastic Leaf Confinement in Asymmetric Network Dynamics*.

## Replay

```sh
uv run --no-project --with numpy python3 verification/verify.py
```

Expected runtime: ~3 seconds on a single CPU core. Expected exit status: `0`,
ending with `ALL VERIFICATION CHECKS PASSED.`

## Scope and Trust Boundary

All structural theorems—the anticommutator trace/coordinate cubic Poisson
bracket, infinite-dimensional Lie-algebra closure, diagonal and balanced-cut
controllability obstructions, $(2n+4)$-dimensional single-edge involutive
closure $\mathcal{D}^{(i,j)}$, Itô–Stratonovich leaf-confinement dichotomy, and
explicit separable symplectic splitting—are proved analytically in `main.tex`.

`verification/verify.py` provides independent numerical confirmation, exact
rational Gaussian-elimination witnesses, and reproducible benchmarks across five
checks:
1. `[1/5]` **Cubic Poisson bracket, Jacobi identity, and Casimir rank:**
   Verifies the coordinate and anticommutator trace formulas to $< 10^{-14}$,
   the Jacobi identity at $n = 4$ to $< 10^{-8}$, exact $\mathbb{Q}$-rank
   witnesses at $n = 4$ ($\mathrm{rank}\,\Pi(X_4) = 6$,
   $\dim\mathcal{D}_{X_4} = 7$, all $8$ linear-relation coefficients nonzero,
   and avoided-cut ratio Jacobian rank $3$ for $S = \lbrace(1,2)\rbrace$) and $n = 6$
   (avoided-cut ratio Jacobian ranks $9, 7, 3$ for out-star, $2$-path, and
   $3$-path), the generic ranks
   $(\dim\mathcal{D}_X, \mathrm{rank}\,\Pi) = (6,6), (7,6), (10,10), (12,12)$
   for $n = 3, 4, 5, 6$, and numerical projective bipartition-determinant
   Casimir Jacobian ranks $5, 18, 40$ at $n = 4, 6, 8$.
2. `[2/5]` **Single-edge involutive closure $\mathcal{D}^{(1,2)}$:**
   Verifies all 20 closed-form Lie brackets of $\mathcal{D}^{(1,2)}$ at
   $n = 4, 5, 6$ to $< 10^{-8}$.
3. `[3/5]` **Balanced-cut obstructions and Sussmann orbit table:** Verifies
   trajectory conservation of cut-avoiding bipartition-determinant ratios under
   random piecewise-constant $D(t), L(t), u_{12}(t)$ at $n = 4, 6$ ($< 10^{-8}$)
   and computes matched 8-substep variational-pullback Sussmann orbit lower
   bounds across all 19 checked entries at $n = 4, 5, 6$ (18/19 match proven
   upper bounds; $n = 5$ out-star $17/20$ is a numerical lower bound).
4. `[4/5]` **Itô–Stratonovich exactness and SDE leaf confinement:** Verifies
   $DV_k[V_k] = V_k$ and $DW_k[W_k] \equiv 0$, and compares Casimir-ratio drift
   under diagonal vs. transverse off-diagonal noise at $n = 6$.
5. `[5/5]` **Explicit separable symplectic splitting benchmark:** Compares
   2nd-order Störmer–Verlet and 4th-order FSAL Yoshida explicit splitting in
   $2n = 12$ variables against ambient RK4 in $N = 30$ variables at $n = 6$,
   $T = 400$, $dt = 0.025$ (evaluating energy error at every step and confirming
   unit-normalized Casimir conservation $< 10^{-14}$).
