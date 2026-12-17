# Curves and surfaces

## 01 Cubic Bézier

With u = 1 − t, B(t) = u³P₀ + 3u²tP₁ + 3ut²P₂ + t³P₃ for t ∈ [0,1]. Endpoint derivatives are 3(P₁ − P₀) and 3(P₃ − P₂).

A zero derivative leaves the first-order tangent undefined. Proportional nonzero derivatives in the same direction give a smooth direction at a join. Matching velocity additionally requires equal derivatives under a shared parameter.

For P₀ = (0,0), P₁ = (0,1), P₂ = (1,1), P₃ = (1,0), B(0.5) = (0.5,0.75). Moving P₁ to (0,2) leaves both endpoints fixed and changes B(0.5) to (0.5,1.125).

## 02 Uniform cubic B-spline

Four consecutive points have weights [(1−t)³, 3t³−6t²+4, −3t³+3t²+3t+1, t³]/6 on an interior span.

Interior control vertices usually lie off the curve. End conditions affect the outer spans.

## 03 Centripetal Catmull–Rom

Knots satisfy tᵢ₊₁ − tᵢ = √‖Pᵢ₊₁ − Pᵢ‖. A four-point segment interpolates the middle pair.

Coincident consecutive points give a zero knot interval.

## 04 Euler spiral

Curvature κ(s) = κ₀ + ks gives heading θ(s) = θ₀ + κ₀s + ks²/2 in arc length s.

Positions follow by integrating (cos θ, sin θ). Equal parameter steps on other curves need not give equal arc length.

## 05 Superellipse

abs(x/a)ⁿ + abs(y/b)ⁿ = 1, a,b,n positive.

n = 2 gives an ellipse. At n ≤ 1 the boundary has corners.

## 06 Tangent fillet

For two rays with interior angle θ between 0 and π, a tangent circle of radius r meets each ray r/tan(θ/2) from the corner.

The tangent distances may exceed the available edges. Tangency alone leaves a curvature jump.

## 07 Offset curve

Q(s) = P(s) + dN(s), with signed distance d and a chosen unit normal N.

For an oriented arc-length parameter, 1 − dκ = 0 signals a local singularity. Global overlaps are also possible.

## 08 Catenary

y = a cosh((x−b)/a) + c for a > 0 with y pointing up.

This ideal equilibrium assumes a flexible line under uniform weight per unit length. Two endpoints alone leave sag undetermined.

## 09 Polar rose

r = a cos(kθ). For positive integer k the petal count is k when odd, 2k when even.

Negative radius reverses direction. Clipping negative values changes the shape.

## 10 Logarithmic spiral

r = a exp(bθ). One turn scales radius by exp(2πb).

With b = 0 the radius is constant.

## 39 Arc-length sampling

s(t) = ∫₀ᵗ ‖P′(u)‖du. Inverting cumulative length maps equal distances to parameter values.

A sampled polyline approximates the length. Repeated samples can make inversion ambiguous.

## 46 Surface of revolution

A profile (r,z) sweeps out (r cos θ, r sin θ, z).

At r = 0 the angular parameter collapses.

## 47 Ruled surface

S(u,v) = (1−v)A(u) + vB(u), v ∈ [0,1].

Reversing one boundary's parameter changes which points connect.

## 48 Bézier patch

S(u,v) = Σᵢⱼ Bᵢᵐ(u)Bⱼⁿ(v)Pᵢⱼ with Bernstein weights.

Shared edge controls with matching parameterization give positional continuity. Normal continuity depends on neighbouring control rows.
