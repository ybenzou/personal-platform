# Fields, frequencies and sampling

## Fourier series

A finite periodic profile can be represented by f(θ) = c + Σₖ [aₖ cos(kθ) + bₖ sin(kθ)] for positive integer k.

The mean c and harmonic amplitudes are independent. Distinct frequencies can alias when sampled too sparsely.

## 21 Flow field

A trajectory satisfies p′(t) = v(p(t),t).

Normalizing v preserves the local direction where nonzero but changes speed.

## 22 Gradient field

∇f = (∂f/∂x,∂f/∂y) gives steepest local increase under the Euclidean metric.

At stationary points it has no preferred direction.

## 23 Curl of a scalar potential

For a twice continuously differentiable scalar ψ, the field (∂ψ/∂y,−∂ψ/∂x) has zero divergence.

A discrete integrator can introduce numerical drift.

## 24 Gradient noise

Local dot products of lattice gradients with displacement vectors are blended by continuous weights.

Reproduction depends on the gradients, interpolation and coordinate scale.

## 25 Fractional Brownian sum

A finite octave sum Σⱼ aʲ N(bʲp) combines amplitude factor a and frequency factor b.

It approximates multiscale texture. Finite sampling limits the highest resolvable frequency.

## 26 Domain warp

g(p) = f(p + αv(p)) evaluates a source field at transformed positions.

A singular Jacobian of the coordinate map can collapse local detail.
