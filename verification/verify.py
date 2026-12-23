#!/usr/bin/env python3
"""
Self-contained verification suite for:
  Cubic Poisson Geometry, Balanced-Cut Controllability Obstructions,
  and Stochastic Leaf Confinement in Asymmetric Network Dynamics
  (Tavis Rudd, December 2026)

Replay:
  uv run --no-project --with numpy python3 verification/verify.py
"""
from __future__ import annotations

from fractions import Fraction
import time
from itertools import combinations
import numpy as np


def exact_q_rank(rows: list[list[Fraction]]) -> int:
    M = [r[:] for r in rows]
    m, n = len(M), len(M[0])
    r = 0
    for c in range(n):
        piv = next((i for i in range(r, m) if M[i][c] != 0), None)
        if piv is None:
            continue
        M[r], M[piv] = M[piv], M[r]
        inv = Fraction(1, 1) / M[r][c]
        M[r] = [v * inv for v in M[r]]
        for i in range(m):
            if i != r and M[i][c] != 0:
                f = M[i][c]
                M[i] = [M[i][j] - f * M[r][j] for j in range(n)]
        r += 1
    return r


def off(M: np.ndarray) -> np.ndarray:
    R = M.copy()
    np.fill_diagonal(R, 0.0)
    return R


def diag_mat(M: np.ndarray) -> np.ndarray:
    return np.diag(np.diag(M))


def Vi(X: np.ndarray, i: int) -> np.ndarray:
    E = np.zeros_like(X)
    E[i, i] = 1.0
    return E @ X + X @ E


def Wi(X: np.ndarray, i: int) -> np.ndarray:
    E = np.zeros_like(X)
    E[i, i] = 1.0
    return off(X @ E @ X)


def lie_br(F, G, X: np.ndarray, h: float = 1e-6) -> np.ndarray:
    return (G(X + h * F(X)) - G(X - h * F(X))) / (2.0 * h) - (
        F(X + h * G(X)) - F(X - h * G(X))
    ) / (2.0 * h)


def check_part1_poisson_and_casimirs() -> None:
    print("[1/5] Cubic Poisson bracket, Jacobi identity, Lie algebroid, & Casimir rank")
    rng = np.random.default_rng(202601)
    n = 5
    X = off(rng.standard_normal((n, n)))

    # 1a. Coordinate vs anticommutator trace formula
    max_trace_err = 0.0
    for a in range(n):
        for b in range(n):
            if a == b:
                continue
            df = np.zeros((n, n))
            df[b, a] = 1.0
            for c in range(n):
                for d in range(n):
                    if c == d:
                        continue
                    dg = np.zeros((n, n))
                    dg[d, c] = 1.0
                    v_coord = 0.5 * (
                        (X[a, c] * X[c, b] + X[a, d] * X[d, b]) * X[c, d]
                        - (X[c, a] * X[a, d] + X[c, b] * X[b, d]) * X[a, b]
                    )
                    v_trace = 0.5 * np.trace(
                        diag_mat(X @ df @ X) @ (X @ dg + dg @ X)
                        - diag_mat(X @ dg @ X) @ (X @ df + df @ X)
                    )
                    max_trace_err = max(max_trace_err, abs(v_coord - v_trace))
    assert max_trace_err < 1e-14, max_trace_err

    # 1b. Direct Jacobi identity check on coordinate triples at n=4 (fast exact)
    X4 = off(rng.standard_normal((4, 4)))
    idx4 = [(i, j) for i in range(4) for j in range(4) if i != j]
    N4 = len(idx4)

    def Pi_mat(M: np.ndarray, idx: list[tuple[int, int]]) -> np.ndarray:
        N = len(idx)
        P = np.zeros((N, N))
        for k in range(M.shape[0]):
            v = np.array([Vi(M, k)[i, j] for i, j in idx])
            w = np.array([Wi(M, k)[i, j] for i, j in idx])
            P += 0.5 * (np.outer(w, v) - np.outer(v, w))
        return P

    P0 = Pi_mat(X4, idx4)
    h = 1e-6
    dP = np.zeros((N4, N4, N4))
    for l, (a, b) in enumerate(idx4):
        E = np.zeros((4, 4))
        E[a, b] = h
        dP[l] = (Pi_mat(X4 + E, idx4) - Pi_mat(X4 - E, idx4)) / (2.0 * h)
    jac_err = 0.0
    for i in range(N4):
        for j in range(i + 1, N4):
            for k in range(j + 1, N4):
                s = (
                    np.dot(P0[:, i], dP[:, j, k])
                    + np.dot(P0[:, j], dP[:, k, i])
                    + np.dot(P0[:, k], dP[:, i, j])
                )
                jac_err = max(jac_err, abs(s))
    assert jac_err < 1e-8, jac_err

    # 1c. Rank of D and Pi for n=3,4,5,6
    ranks = {}
    for m in (3, 4, 5, 6):
        Xm = off(rng.standard_normal((m, m)))
        idxm = [(i, j) for i in range(m) for j in range(m) if i != j]
        cols = [np.array([Vi(Xm, k)[i, j] for i, j in idxm]) for k in range(m)] + [
            np.array([Wi(Xm, k)[i, j] for i, j in idxm]) for k in range(m)
        ]
        rkD = int(np.linalg.matrix_rank(np.column_stack(cols), tol=1e-9))
        rkP = int(np.linalg.matrix_rank(Pi_mat(Xm, idxm), tol=1e-9))
        ranks[m] = (rkD, rkP)
    # Exact rational witness at n=4:
    # (i) rank Pi(X4) = 6, dim D(X4) = 7,
    # (ii) Jacobian rank = 3 for the 3 avoided ratios of S={(1,2)},
    # (iii) all 8 coefficients (a_k, b_k) of the unique linear relation sum(a_k V_k + b_k W_k)=0 are nonzero
    #       (proving generically every V_k, W_k not in im Pi^sharp at n=4).
    X4_int = [[0, 1, 1, 2], [-1, 0, 2, 2], [1, -1, 0, 2], [2, 1, -1, 0]]
    X4_q = [[Fraction(v) for v in row] for row in X4_int]
    Pi4_q = [[Fraction(0) for _ in range(N4)] for _ in range(N4)]
    cols4_q = []
    for k in range(4):
        vk = [Fraction(int(k == i) + int(k == j)) * X4_q[i][j] for i, j in idx4]
        wk = [X4_q[i][k] * X4_q[k][j] for i, j in idx4]
        cols4_q.append(vk)
        for p in range(N4):
            for q in range(N4):
                Pi4_q[p][q] += Fraction(1, 2) * (wk[p] * vk[q] - vk[p] * wk[q])
    for k in range(4):
        wk = [X4_q[i][k] * X4_q[k][j] for i, j in idx4]
        cols4_q.append(wk)
    assert exact_q_rank(Pi4_q) == 6
    assert exact_q_rank(cols4_q) == 7
    # Dropping any single generator from {V_1..V_4, W_1..W_4} still has rank 7 <=> all 8 relation coeffs != 0
    for drop in range(8):
        assert exact_q_rank([cols4_q[j] for j in range(8) if j != drop]) == 7

    def det2_q(M, I, J):
        return M[I[0]][J[0]] * M[I[1]][J[1]] - M[I[0]][J[1]] * M[I[1]][J[0]]

    avoid4 = [((0, 1), (2, 3)), ((1, 2), (0, 3)), ((1, 3), (0, 2)), ((2, 3), (0, 1))]
    d_vals = [det2_q(X4_q, I, J) for I, J in avoid4]
    assert d_vals[0] != 0
    d_grads = []
    for I, J in avoid4:
        g = [Fraction(0) for _ in range(N4)]
        for p, (a, b) in enumerate(idx4):
            if a in I and b in J:
                ri, ci = I.index(a), J.index(b)
                sign = Fraction(1 if (ri + ci) % 2 == 0 else -1)
                g[p] = sign * X4_q[I[1 - ri]][J[1 - ci]]
        d_grads.append(g)
    jac_ratios_q = [
        [
            (d_grads[r][p] * d_vals[0] - d_vals[r] * d_grads[0][p])
            / (d_vals[0] * d_vals[0])
            for p in range(N4)
        ]
        for r in range(1, 4)
    ]
    assert exact_q_rank(jac_ratios_q) == 3
    # Also exact Q-rank 5 for all 6 bipartition-determinant ratios at X4 (proving dim D <= 7 everywhere at n=4)
    all4 = [(I, tuple(x for x in range(4) if x not in I)) for I in combinations(range(4), 2)]
    all4_vals = [det2_q(X4_q, I, J) for I, J in all4]
    assert all(v != 0 for v in all4_vals)
    all4_grads = []
    for I, J in all4:
        g = [Fraction(0) for _ in range(N4)]
        for p, (a, b) in enumerate(idx4):
            if a in I and b in J:
                ri, ci = I.index(a), J.index(b)
                sign = Fraction(1 if (ri + ci) % 2 == 0 else -1)
                g[p] = sign * X4_q[I[1 - ri]][J[1 - ci]]
        all4_grads.append(g)
    jac_all4_q = [
        [(all4_grads[r][p] * all4_vals[0] - all4_vals[r] * all4_grads[0][p]) / (all4_vals[0] * all4_vals[0]) for p in range(N4)]
        for r in range(1, 6)
    ]
    assert exact_q_rank(jac_all4_q) == 5

    # Exact rational Jacobian-rank witness at n=6 for avoided-cut ratios of out-star (9), 2-path (7), 3-path (3)
    X6_int = [
        [0, 1, -1, 2, 1, -1],
        [-1, 0, 2, 1, -1, 3],
        [2, -1, 0, 1, 2, 1],
        [1, 2, -1, 0, 1, -2],
        [-1, 1, 2, -1, 0, 1],
        [1, -2, 1, 2, -1, 0],
    ]
    X6_q = [[Fraction(v) for v in row] for row in X6_int]
    idx6 = [(i, j) for i in range(6) for j in range(6) if i != j]

    def det3_q(M, I, J):
        a, b, c = I
        d, e, f = J
        return (
            M[a][d] * (M[b][e] * M[c][f] - M[b][f] * M[c][e])
            - M[a][e] * (M[b][d] * M[c][f] - M[b][f] * M[c][d])
            + M[a][f] * (M[b][d] * M[c][e] - M[b][e] * M[c][d])
        )

    def grad_det3_q(M, I, J):
        g = [Fraction(0) for _ in range(30)]
        for p, (r, c) in enumerate(idx6):
            if r in I and c in J:
                ri, ci = I.index(r), J.index(c)
                subI = [I[u] for u in range(3) if u != ri]
                subJ = [J[v] for v in range(3) if v != ci]
                sign = Fraction(1 if (ri + ci) % 2 == 0 else -1)
                g[p] = sign * (M[subI[0]][subJ[0]] * M[subI[1]][subJ[1]] - M[subI[0]][subJ[1]] * M[subI[1]][subJ[0]])
        return g

    for edges_s, exp_rank in (
        ([], 18),
        ([(0, k) for k in range(1, 6)], 9),
        ([(0, 1), (1, 2)], 7),
        ([(0, 1), (1, 2), (2, 3)], 3),
    ):
        avoid6 = [
            (I, tuple(x for x in range(6) if x not in I))
            for I in combinations(range(6), 3)
            if all(not (u in I and v not in I) for u, v in edges_s)
        ]
        vals6 = [det3_q(X6_q, I, J) for I, J in avoid6]
        piv = next(k for k, v in enumerate(vals6) if v != 0)
        grads6 = [grad_det3_q(X6_q, I, J) for I, J in avoid6]
        jac6 = [
            [(grads6[r][p] * vals6[piv] - vals6[r] * grads6[piv][p]) / (vals6[piv] * vals6[piv]) for p in range(30)]
            for r in range(len(avoid6)) if r != piv
        ]
        assert exact_q_rank(jac6) == exp_rank
    assert ranks == {3: (6, 6), 4: (7, 6), 5: (10, 10), 6: (12, 12)}, ranks

    # 1d. Complete bipartition-determinant Casimir rank at n=4, 6, 8
    cas_ranks = {}
    for m in (4, 6, 8):
        Xm = off(rng.standard_normal((m, m)))
        idxm = [(i, j) for i in range(m) for j in range(m) if i != j]
        parts = list(combinations(range(m), m // 2))

        def log_ratios(M: np.ndarray) -> np.ndarray:
            vals = np.array(
                [
                    np.log(abs(np.linalg.det(M[np.ix_(I, [x for x in range(m) if x not in I])])))
                    for I in parts
                ]
            )
            return vals - vals[0]

        J = np.zeros((len(parts), len(idxm)))
        for c, (a, b) in enumerate(idxm):
            E = np.zeros((m, m))
            E[a, b] = h
            J[:, c] = (log_ratios(Xm + E) - log_ratios(Xm - E)) / (2.0 * h)
        cas_ranks[m] = int(np.linalg.matrix_rank(J, tol=1e-7))
    assert cas_ranks == {4: 5, 6: 18, 8: 40}, cas_ranks
    print(
        f"  PASS (trace_err={max_trace_err:.2e}; jac_err={jac_err:.2e}; "
        f"ranks={ranks}; casimir_ranks={cas_ranks})"
    )


def check_part2_single_edge_closure() -> None:
    print("[2/5] Exact (2n+4)-dimensional single-edge involutive closure D^(1,2)")
    rng = np.random.default_rng(202602)
    max_err_all = 0.0
    for n in (4, 5, 6):
        X = off(rng.standard_normal((n, n)))
        E01 = np.zeros((n, n))
        E01[0, 1] = 1.0
        P0 = lambda M: E01
        PL = lambda M: off(M @ E01)
        PR = lambda M: off(E01 @ M)
        P2 = lambda M: off(M @ E01 @ M)

        # Check all 20 closed-form bracket identities in Theorem 1.2(3)
        err = 0.0
        for k in range(n):
            err = max(err, np.max(np.abs(lie_br(P0, lambda M, k=k: Vi(M, k), X) - ((k in (0, 1)) * E01))))
            err = max(
                err,
                np.max(
                    np.abs(
                        lie_br(P0, lambda M, k=k: Wi(M, k), X)
                        - ((1.0 if k == 0 else 0.0) * PL(X) + (1.0 if k == 1 else 0.0) * PR(X))
                    )
                ),
            )
            err = max(err, np.max(np.abs(lie_br(PL, lambda M, k=k: Vi(M, k), X) - ((-1.0 if k == 0 else (1.0 if k == 1 else 0.0)) * PL(X)))))
            err = max(err, np.max(np.abs(lie_br(PR, lambda M, k=k: Vi(M, k), X) - ((1.0 if k == 0 else (-1.0 if k == 1 else 0.0)) * PR(X)))))
            err = max(err, np.max(np.abs(lie_br(P2, lambda M, k=k: Vi(M, k), X) - (-(k in (0, 1)) * P2(X)))))
            if k == 0:
                err = max(err, np.max(np.abs(lie_br(PL, lambda M, k=k: Wi(M, k), X))))
                err = max(err, np.max(np.abs(lie_br(PR, lambda M, k=k: Wi(M, k), X) - (-X[1, 0] * Vi(X, 0) + X[0, 1] * X[1, 0] * E01 + P2(X)))))
                err = max(err, np.max(np.abs(lie_br(P2, lambda M, k=k: Wi(M, k), X) - (X[0, 1] * X[1, 0] * PL(X)))))
            elif k == 1:
                err = max(err, np.max(np.abs(lie_br(PL, lambda M, k=k: Wi(M, k), X) - (-X[1, 0] * Vi(X, 1) + X[0, 1] * X[1, 0] * E01 + P2(X)))))
                err = max(err, np.max(np.abs(lie_br(PR, lambda M, k=k: Wi(M, k), X))))
                err = max(err, np.max(np.abs(lie_br(P2, lambda M, k=k: Wi(M, k), X) - (X[0, 1] * X[1, 0] * PR(X)))))
            else:
                err = max(err, np.max(np.abs(lie_br(PL, lambda M, k=k: Wi(M, k), X) - (X[0, k] * X[k, 0] * E01))))
                err = max(err, np.max(np.abs(lie_br(PR, lambda M, k=k: Wi(M, k), X) - (X[1, k] * X[k, 1] * E01))))
                err = max(
                    err,
                    np.max(
                        np.abs(
                            lie_br(P2, lambda M, k=k: Wi(M, k), X)
                            - (-X[1, k] * X[k, 0] * Vi(X, k) + X[1, k] * X[k, 1] * PL(X) + X[0, k] * X[k, 0] * PR(X))
                        )
                    ),
                )
        err = max(err, np.max(np.abs(lie_br(P0, PL, X))))
        err = max(err, np.max(np.abs(lie_br(P0, PR, X))))
        err = max(err, np.max(np.abs(lie_br(P0, P2, X))))
        err = max(err, np.max(np.abs(lie_br(PL, PR, X))))
        err = max(err, np.max(np.abs(lie_br(PL, P2, X) - (-X[1, 0] * PL(X)))))
        err = max(err, np.max(np.abs(lie_br(PR, P2, X) - (-X[1, 0] * PR(X)))))
        assert err < 1e-8, (n, err)
        max_err_all = max(max_err_all, err)
    print(f"  PASS (all 20 closed-form Lie brackets of D^(1,2) verified at n=4,5,6; max_err={max_err_all:.2e})")


def _flow_step(F, X: np.ndarray, dt: float) -> np.ndarray:
    k1 = F(X)
    k2 = F(X + 0.5 * dt * k1)
    k3 = F(X + 0.5 * dt * k2)
    k4 = F(X + dt * k3)
    return X + (dt / 6.0) * (k1 + 2.0 * k2 + 2.0 * k3 + k4)


def _orbit_dim(n: int, control_mats: list[np.ndarray], dt: float = 0.05) -> int:
    rng = np.random.default_rng(123)
    X0 = off(rng.standard_normal((n, n))) * 0.4
    idx = [(i, j) for i in range(n) for j in range(n) if i != j]
    vec = lambda M: np.array([M[i, j] for i, j in idx])
    vecs = [vec(Vi(X0, k)) for k in range(n)] + [vec(Wi(X0, k)) for k in range(n)] + [vec(U) for U in control_mats]
    for _ in range(60):
        seq = []
        Xc = X0.copy()
        for _ in range(3):
            D = np.diag(rng.standard_normal(n))
            L = np.diag(rng.standard_normal(n))
            us = rng.standard_normal(len(control_mats))
            U_comb = sum((u * U for u, U in zip(us, control_mats)), np.zeros((n, n)))
            F = lambda M, D=D, L=L, U_comb=U_comb: off(M @ D @ M) + L @ M + M @ L + U_comb
            seq.append((D, L, U_comb, F))
            hf = dt / 8.0
            for _ in range(8):
                Xc = _flow_step(F, Xc, hf)
        D2 = np.diag(rng.standard_normal(n))
        L2 = np.diag(rng.standard_normal(n))
        us2 = rng.standard_normal(len(control_mats))
        Vc = off(Xc @ D2 @ Xc) + L2 @ Xc + Xc @ L2 + sum((u * U for u, U in zip(us2, control_mats)), np.zeros((n, n)))
        for D, L, U_comb, F in reversed(seq):
            df = lambda M, V, D=D, L=L: off(V @ D @ M + M @ D @ V) + L @ V + V @ L
            h = -dt / 8.0
            for _ in range(8):
                k1x, k1v = F(Xc), df(Xc, Vc)
                k2x, k2v = F(Xc + 0.5 * h * k1x), df(Xc + 0.5 * h * k1x, Vc + 0.5 * h * k1v)
                k3x, k3v = F(Xc + 0.5 * h * k2x), df(Xc + 0.5 * h * k2x, Vc + 0.5 * h * k2v)
                k4x, k4v = F(Xc + h * k3x), df(Xc + h * k3x, Vc + h * k3v)
                Xc = Xc + (h / 6.0) * (k1x + 2.0 * k2x + 2.0 * k3x + k4x)
                Vc = Vc + (h / 6.0) * (k1v + 2.0 * k2v + 2.0 * k3v + k4v)
        vecs.append(vec(Vc))
    sv = np.linalg.svd(np.column_stack(vecs), compute_uv=False)
    return int(np.sum(sv > 1e-6 * sv[0]))


def _edge(n: int, i: int, j: int) -> np.ndarray:
    E = np.zeros((n, n))
    E[i, j] = 1.0
    return E


def check_part3_balanced_cut_and_larc() -> None:
    print("[3/5] Balanced-cut controllability obstructions & Sussmann orbit table")
    # 3a. Exact trajectory conservation of avoided balanced-cut ratios under E_12
    rng = np.random.default_rng(202603)
    for n, expected_avoid in ((4, 4), (6, 14)):
        m = n // 2
        X = off(rng.standard_normal((n, n))) * 0.5
        avoid = [
            (I, tuple(x for x in range(n) if x not in I))
            for I in combinations(range(n), m)
            if not (0 in I and 1 not in I)
        ]
        assert len(avoid) == expected_avoid
        ratios = lambda M: (lambda ds: ds / ds[0])(np.array([np.linalg.det(M[np.ix_(I, J)]) for I, J in avoid]))
        r0 = ratios(X)
        dt = 0.002
        for _ in range(30):
            D = np.diag(rng.standard_normal(n))
            L = np.diag(rng.standard_normal(n))
            E01 = rng.standard_normal() * _edge(n, 0, 1)
            X = _flow_step(lambda M, D=D, L=L, E01=E01: off(M @ D @ M) + L @ M + M @ L + E01, X, dt)
        drift = float(np.max(np.abs(ratios(X) - r0)))
        assert drift < 1e-8, (n, drift)

    # 3b. Exact Sussmann orbit dimensions for n=4, 5, 6
    expected = {
        4: [
            ("D only", [], 7),
            ("single edge", [_edge(4, 0, 1)], 9),
            ("out-star", [_edge(4, 0, k) for k in range(1, 4)], 10),
            ("2-path", [_edge(4, 0, 1), _edge(4, 1, 2)], 11),
            ("Ham path", [_edge(4, k, k + 1) for k in range(3)], 12),
            ("1 dense U", [off(np.random.default_rng(104).standard_normal((4, 4)))], 12),
        ],
        5: [
            ("D only", [], 10),
            ("single edge", [_edge(5, 0, 1)], 14),
            ("out-star", [_edge(5, 0, k) for k in range(1, 5)], 17),
            ("2-path", [_edge(5, 0, 1), _edge(5, 1, 2)], 20),
            ("Ham path", [_edge(5, k, k + 1) for k in range(4)], 20),
            ("1 dense U", [off(np.random.default_rng(105).standard_normal((5, 5)))], 20),
        ],
        6: [
            ("D only", [], 12),
            ("single edge", [_edge(6, 0, 1)], 16),
            ("out-star", [_edge(6, 0, k) for k in range(1, 6)], 21),
            ("2-path", [_edge(6, 0, 1), _edge(6, 1, 2)], 23),
            ("3-path", [_edge(6, 0, 1), _edge(6, 1, 2), _edge(6, 2, 3)], 27),
            ("Ham path", [_edge(6, k, k + 1) for k in range(5)], 30),
            ("1 dense U", [off(np.random.default_rng(106).standard_normal((6, 6)))], 30),
        ],
    }
    for n, cases in expected.items():
        for name, ctrls, exp_rk in cases:
            rk = _orbit_dim(n, ctrls)
            assert rk == exp_rk, (n, name, rk, exp_rk)
    print("  PASS (avoided-cut ratio conservation <1e-8; all 19 orbit lower bounds verified, 18/19 match proven upper bounds)")


def check_part4_ito_stratonovich_confinement() -> None:
    print("[4/5] Ito-Stratonovich exactness (DV_k[V_k]=V_k, DW_k[W_k]=0) & SDE leaf confinement")
    rng = np.random.default_rng(202604)
    n = 6
    X = off(rng.standard_normal((n, n))) * 0.35
    h = 1e-6
    err_V = max(np.max(np.abs((Vi(X + h * Vi(X, k), k) - Vi(X - h * Vi(X, k), k)) / (2 * h) - Vi(X, k))) for k in range(n))
    err_W = max(np.max(np.abs((Wi(X + h * Wi(X, k), k) - Wi(X - h * Wi(X, k), k)) / (2 * h))) for k in range(n))
    assert err_V < 1e-9 and err_W < 1e-14

    # Compare Heun (Stratonovich) SDE with diagonal noise (exact Ito=Stratonovich up to -1/2 sigma^2 V_k)
    # vs transverse off-diagonal noise on bipartition-determinant ratios at n=6
    parts = list(combinations(range(n), 3))
    ratios = lambda M: (lambda ds: ds / ds[0])(np.array([np.linalg.det(M[np.ix_(I, [x for x in range(n) if x not in I])]) for I in parts]))
    r0 = ratios(X)

    # Diagonal noise (Ito -> Stratonovich drift -0.5 sigma^2 V_k, zero for W_k) via Heun scheme
    dt = 2e-4
    n_steps = 400
    sig = 0.25
    tau = 0.25
    Xd = X.copy()
    for _ in range(n_steps):
        dB = rng.standard_normal(n) * np.sqrt(dt)
        dW = rng.standard_normal(n) * np.sqrt(dt)

        def inc(M):
            drift = off(M @ M) - 0.5 * sig * sig * sum(Vi(M, k) for k in range(n))
            diff = sum(sig * dB[k] * Vi(M, k) + tau * dW[k] * Wi(M, k) for k in range(n))
            return drift * dt + diff

        k1 = inc(Xd)
        k2 = inc(Xd + k1)
        Xd = Xd + 0.5 * (k1 + k2)
    diag_drift = float(np.max(np.abs(ratios(Xd) - r0)))

    # Transverse isotropic off-diagonal noise
    Xt = X.copy()
    for _ in range(n_steps):
        G = off(rng.standard_normal((n, n))) * np.sqrt(dt) * 0.25
        k1 = off(Xt @ Xt) * dt + G
        k2 = off((Xt + k1) @ (Xt + k1)) * dt + G
        Xt = Xt + 0.5 * (k1 + k2)
    trans_drift = float(np.max(np.abs(ratios(Xt) - r0)))

    assert diag_drift < 1e-5, diag_drift
    assert trans_drift > 1e-1, trans_drift
    print(f"  PASS (DV_k[V_k] err={err_V:.2e}, DW_k[W_k] err={err_W:.2e}; diag_ratio_drift={diag_drift:.2e} vs transverse={trans_drift:.2e})")


def check_part5_separable_symplectic_benchmark() -> None:
    print("[5/5] Explicit separable symplectic splitting (Stormer-Verlet & Yoshida-4) vs ambient RK4")
    # Exact Cayley S_6 witness
    K = np.zeros((6, 6))
    for i, j, v in [(0, 1, 1), (0, 2, 1), (2, 4, 1), (4, 5, 1), (1, 3, 2), (3, 5, 2)]:
        K[i, j] = v
        K[j, i] = -v
    Q = (np.eye(6) - K) @ np.linalg.inv(np.eye(6) + K)
    J6 = np.zeros((6, 6))
    for b in range(3):
        J6[2 * b, 2 * b + 1] = 1.0
        J6[2 * b + 1, 2 * b] = -1.0
    S6 = Q @ J6 @ Q.T
    A = np.linalg.inv(S6)

    def H_A(th, rho):
        M = np.cos(th)[:, None] * A + np.diag(np.sin(th))
        return -np.sum(np.log(rho)) - 2.0 * np.log(abs(np.linalg.det(M)))

    def dU_dth(th):
        c, s = np.cos(th), np.sin(th)
        M = c[:, None] * A + np.diag(s)
        Minv = np.linalg.inv(M)
        N = (-s)[:, None] * A + np.diag(c)
        return -2.0 * np.diag(N @ Minv)

    def Phi(th, rho):
        c, s = np.cos(th), np.sin(th)
        M = c[:, None] * A + np.diag(s)
        Minv = np.linalg.inv(M)
        AMinv = A @ Minv
        X = np.zeros((6, 6))
        for i in range(6):
            for j in range(6):
                if i == j:
                    continue
                if abs(c[i]) >= abs(s[i]):
                    X[i, j] = Minv[i, j] / (np.sqrt(rho[i] * rho[j]) * c[i])
                else:
                    X[i, j] = -AMinv[i, j] / (np.sqrt(rho[i] * rho[j]) * s[i])
        return X

    parts = list(combinations(range(6), 3))
    dets = lambda M: np.array([np.linalg.det(M[np.ix_(I, [x for x in range(6) if x not in I])]) for I in parts])
    ratios = lambda M: (lambda d: d / np.linalg.norm(d))(dets(M))

    th0 = np.array([0.04, -0.03, 0.02, -0.05, 0.01, 0.01])
    rho0 = np.ones(6) + np.array([0.02, -0.01, 0.015, -0.02, 0.005, -0.01])
    H0 = H_A(th0, rho0)
    X0 = Phi(th0, rho0)
    r0 = ratios(X0)

    T_end = 400.0
    dt = 0.025
    n_steps = int(T_end / dt)

    # 1. Explicit 2nd-order Stormer-Verlet (pure timed loop, then every-step energy check)
    t0 = time.perf_counter()
    th, rho = th0.copy(), rho0.copy()
    g = dU_dth(th)
    for _ in range(n_steps):
        rho = rho - 0.5 * dt * g
        th = th - dt / rho
        g = dU_dth(th)
        rho = rho - 0.5 * dt * g
    t_sv = time.perf_counter() - t0
    cas_err_sv = float(np.max(np.abs(ratios(Phi(th, rho)) - r0)))
    th, rho = th0.copy(), rho0.copy()
    max_dH_sv = 0.0
    g = dU_dth(th)
    for _ in range(n_steps):
        rho = rho - 0.5 * dt * g
        th = th - dt / rho
        g = dU_dth(th)
        rho = rho - 0.5 * dt * g
        max_dH_sv = max(max_dH_sv, abs(H_A(th, rho) - H0))

    # 2. Explicit 4th-order Yoshida splitting (FSAL: 3 dU_dth evals/step; pure timed loop, then every-step energy check)
    cbrt2 = 2.0 ** (1.0 / 3.0)
    w1 = 1.0 / (2.0 - cbrt2)
    w0 = -cbrt2 / (2.0 - cbrt2)
    c_y = [w1 / 2.0, (w0 + w1) / 2.0, (w0 + w1) / 2.0, w1 / 2.0]
    d_y = [w1, w0, w1]
    t0 = time.perf_counter()
    th, rho = th0.copy(), rho0.copy()
    g = dU_dth(th)
    for _ in range(n_steps):
        for j in range(3):
            rho = rho - c_y[j] * dt * g
            th = th - d_y[j] * dt / rho
            g = dU_dth(th)
        rho = rho - c_y[3] * dt * g
    t_y4 = time.perf_counter() - t0
    cas_err_y4 = float(np.max(np.abs(ratios(Phi(th, rho)) - r0)))
    th, rho = th0.copy(), rho0.copy()
    max_dH_y4 = 0.0
    g = dU_dth(th)
    for _ in range(n_steps):
        for j in range(3):
            rho = rho - c_y[j] * dt * g
            th = th - d_y[j] * dt / rho
            g = dU_dth(th)
        rho = rho - c_y[3] * dt * g
        max_dH_y4 = max(max_dH_y4, abs(H_A(th, rho) - H0))

    # 3. Ambient RK4 in N=30 variables
    t0 = time.perf_counter()
    X = X0.copy()
    for _ in range(n_steps):
        k1 = off(X @ X)
        k2 = off((X + 0.5 * dt * k1) @ (X + 0.5 * dt * k1))
        k3 = off((X + 0.5 * dt * k2) @ (X + 0.5 * dt * k2))
        k4 = off((X + dt * k3) @ (X + dt * k3))
        X = X + (dt / 6.0) * (k1 + 2.0 * k2 + 2.0 * k3 + k4)
    t_rk4 = time.perf_counter() - t0
    cas_err_rk4 = float(np.max(np.abs(ratios(X) - r0)))

    assert cas_err_sv < 1e-14 and cas_err_y4 < 1e-14, (cas_err_sv, cas_err_y4)
    assert max_dH_y4 < 1e-8 and max_dH_sv < 1e-5
    print(
        f"  PASS (T={T_end}, dt={dt}: SV2 dH={max_dH_sv:.2e} cas={cas_err_sv:.2e} {t_sv:.2f}s | "
        f"Y4 dH={max_dH_y4:.2e} cas={cas_err_y4:.2e} {t_y4:.2f}s | "
        f"RK4 cas={cas_err_rk4:.2e} {t_rk4:.2f}s)"
    )


def main() -> None:
    check_part1_poisson_and_casimirs()
    check_part2_single_edge_closure()
    check_part3_balanced_cut_and_larc()
    check_part4_ito_stratonovich_confinement()
    check_part5_separable_symplectic_benchmark()
    print("ALL VERIFICATION CHECKS PASSED.")


if __name__ == "__main__":
    main()
