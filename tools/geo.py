# The points of one record as the sky shows them: a region of area 2.55 around its own centre.
import math
import numpy as np


def hull(P):
    P = sorted(map(tuple, P))

    def half(Q):
        h = []
        for p in Q:
            while len(h) > 1 and (h[-1][0]-h[-2][0])*(p[1]-h[-2][1]) - (h[-1][1]-h[-2][1])*(p[0]-h[-2][0]) <= 1e-12:
                h.pop()
            h.append(p)
        return h
    return np.array(half(P)[:-1] + half(P[::-1])[:-1])


def moments(H):
    """Centre and covariance of a polygon, by area."""
    c, A, m, S = H.mean(0), 0, np.zeros(2), np.zeros((2, 2))
    for p, q in zip(H-c, np.roll(H-c, -1, 0)):
        w = (p[0]*q[1] - p[1]*q[0]) / 2
        A += w
        m += w*(p+q)/3
        S += w/12*(np.outer(p, p) + np.outer(q, q) + np.outer(p+q, p+q))
    m /= A
    return c+m, S/A - np.outer(m, m)


def area(H):
    x, y = H[:, 0], H[:, 1]
    return abs(np.dot(x, np.roll(y, -1)) - np.dot(y, np.roll(x, -1))) / 2


def normalise(kind, P):
    # An affine map of the region does not change which arrangement is best. So the right triangle may be drawn
    # equilateral and a convex region may be rounded: the true symmetry of a solution becomes visible.
    if kind == 'triangle':
        P = np.stack([P[:, 0]+P[:, 1]/2, P[:, 1]*math.sqrt(3)/2], 1)
        region = np.array([[0, 0], [1, 0], [.5, math.sqrt(3)/2]])
    elif kind == 'square':
        region = np.array([[0, 0], [1, 0], [1, 1], [0, 1]], float)
    elif kind == 'circle':
        region = np.array([[math.cos(a), math.sin(a)] for a in np.linspace(0, 2*math.pi, 96, endpoint=False)])
    else:
        c, S = moments(hull(P))
        w, V = np.linalg.eigh(S)
        P = (P-c) @ (V @ np.diag(w**-.5) @ V.T).T
        region = hull(P)
    c, _ = moments(region)
    k = math.sqrt(2.55 / area(region))
    return np.round((P-c)*k, 4).tolist(), np.round((region-c)*k, 4).tolist()
