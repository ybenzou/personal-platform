# Time and state

## 44 Reaction–diffusion

A field may evolve as ∂u/∂t = D∇²u + f(u), where f describes local changes.

Boundary conditions and initial data affect the result. Explicit integration stability depends on time and grid spacing.

## 45 Cellular automaton

A synchronous system updates sᵢ(t+1) = F({sⱼ(t) for j in Nᵢ}).

Updating in place can give a different evolution from reading one shared previous state.

## 51 Damped oscillator

Displacement from a fixed target may obey x″ + 2ζωx′ + ω²x = 0, with ω > 0.

0 < ζ < 1 yields decaying oscillation. Motion also depends on initial velocity.

## 52 Harmonic phase

sin(2πt/T + φ) repeats every T. A phase change Δφ advances the waveform by TΔφ/(2π).

Period and phase have different units.

## 53 Cubic timing function

For a parametric curve (x(t),y(t)) the output at progress p is y(t) where x(t) = p.

Multiple roots can give ambiguous timing. Substituting t = p generally changes the mapping.

## 54 Smoothstep

3t²−2t³ takes 0 to 0 and 1 to 1 with zero first derivative at both ends.

These endpoint properties concern the interval [0,1].

## 55 Critical damping

At ζ = 1, x(t) = [x₀ + (v₀ + ωx₀)t] exp(−ωt).

Starting at rest gives monotone settling. A large initial velocity may still cross the target.

## 56 Staggered delay

The i-th start may be tᵢ = t₀ + iΔ. For n starts the span is (n−1)Δ for Δ ≥ 0.

Span between starts and total duration differ by the final interval of activity.
