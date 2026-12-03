---
name: blueprint-svg-motion
version: 5.2.0
description: Research-first creation of Making Software-style technical explainers: accurate structures, causal animation, quantitative invariants, native SVG implementation, and multi-frame browser QA.
---

# Blueprint SVG Motion V5.2

Use this Skill for blue technical-manual illustrations, engineering explainers, animated diagrams, exploded views, computational visualizations, and work inspired by Making Software.

The core rule is:

> Do not draw a mechanism until you can explain what every moving or deforming part does, what constrains it, and what measurable relationship the animation must preserve.

A visually plausible diagram that teaches the wrong mechanism is a failed result.

## Required deliverables

For a new subject, produce all of the following:

1. A research dossier with named mechanism variant, primary sources, parts, constraints, state sequence, equations or invariants, and declared simplifications.
2. A readable final static technical plate.
3. A runnable HTML implementation using semantic inline SVG.
4. A deterministic animation API and exact-time controls.
5. Screenshots at rest, 25%, 50%, 75%, and loop close or final settle.
6. A QA report covering factual, geometric, temporal, numerical, accessibility, clipping, and runtime checks.

A standalone raster image is not a substitute for updating the HTML or the Skill.

## Source hierarchy

Use sources in this order:

1. Standards, patents, original papers, manufacturer manuals, product datasheets, and official engineering documentation.
2. Reputable university or laboratory teaching material.
3. Secondary summaries only to locate stronger sources or clarify terminology.

For every important claim, record:

- source;
- exact mechanism or product variant supported;
- which geometry, timing, equation, or state transition it justifies;
- whether the animation is literal, scaled, or schematic.

Never merge incompatible variants. Examples: TN, IPS, and VA LCDs; self- and mutual-capacitance sensors; linear, tactile, and click switches; global and rolling shutters.

## Research dossier gate

Do not start the final SVG until the following table exists:

| Field | Required content |
|---|---|
| Mechanism variant | Exact technology being explained |
| Functional goal | What input becomes what output |
| Rigid parts | Parts that translate or rotate without deforming |
| Flexible or field elements | Springs, membranes, contact leaves, beams, fields, light, current, data |
| Joints and constraints | Fixed anchors, travel axes, pivots, collisions, contact surfaces |
| State sequence | Rest, approach, contact, actuation, hold, release, recovery, or computational stages |
| Quantitative invariants | Formulae, normalization, travel bounds, monotonicity, timing order, endpoint identities |
| Omitted detail | Explicitly named simplifications |

If the subject is not sufficiently understood, continue research instead of inventing internal geometry.

## Mechanism-to-animation mapping

### 1. One-shot assembly or exploded view

Use when the teaching goal is part hierarchy or construction.

- Semantic part groups follow physically meaningful assembly paths.
- Different parts may have different delays, durations, and trajectories.
- Guides and labels appear after structure settles.
- The final frame freezes and remains readable.

### 2. Cyclic mechanical motion

Use for switches, pumps, speakers, mechanisms, and repeated human interaction.

- Rigid bodies use transforms.
- Springs, rubber, membranes, skin pads, and contact leaves use compatible path morphs or constrained procedural geometry.
- All parts derive from one causal state variable or a physically justified coupled model.
- The cycle must close without drift.

### 3. Flow, field, beam, or signal motion

Use for electrons, light, current, data, heat, and fluid.

- The containing structure usually remains static.
- Animate packets, phase, path, intensity, or local field shape.
- Effects may only occur after their cause reaches the relevant part.
- Do not make the apparatus float merely to prove it is animated.

### 4. Computational or mathematical animation

Use for convolution, Bézier construction, sampling, interpolation, rasterization, and algorithms.

- Animate the variable being computed.
- Show intermediate state, not only input and output.
- Calculate values from the actual formula used in the explanation.
- Add assertions for normalization, bounds, symmetry, endpoint identities, or numerical agreement.

### 5. Temporal sampling animation

Use for rolling shutter, scanning, refresh, and sequential readout.

- Make the per-row, per-column, or per-sample time offset visible.
- Distinguish scene motion from sampling motion.
- The captured result must be generated from the timing model, not hand-drawn to look plausible.

## Human contact and soft-body rules

When a finger, hand, rubber boot, membrane, or other compliant body appears:

- separate rigid or near-rigid regions from compliant tissue;
- define first contact before downstream travel begins;
- enlarge or flatten the contact patch as compression increases;
- preserve attachment and joint continuity;
- do not scale the entire hand or finger as a single balloon;
- validate approach, first contact, actuation, bottom-out, return, and separation as distinct frames.

Long keys such as a spacebar require the appropriate stabilizer structure. Do not replace a long key with several invented square keys.

## Drawing rules

- Use semantic inline SVG, not a screenshot hidden inside SVG.
- Group by functional part, subsystem, field, or computational stage.
- Shared centers, apertures, tracks, and contact points must be generated from shared anchors or variables.
- Use one stable projection system. Do not mix incompatible isometric angles.
- Use thin non-scaling strokes, a warm near-white paper, one cobalt blue family, and restrained pale fills.
- Hatching indicates a sectioned material or designated surface, not generic decoration.
- Labels must attach to real geometry and must not introduce unsupported specifications.
- Do not add fake measurements to make a diagram look technical.

## Motion rules

- Choose easing from the mechanism. A restrained cubic curve is a default, not proof of physical correctness.
- Contact, trigger, impact, and state changes must occur in the correct order.
- A cyclic state must have a defined rest state and a closed return.
- A one-shot diagram must stop at a readable final state.
- Continuous loops are allowed when the mechanism itself is continuous or repetitive.
- Ambient drift is normally forbidden in technical explainers.
- Every loop must support pause and deterministic progress scrubbing. Paused, manual, and reduced-motion modes must not leave an active RAF loop.
- Rigid bodies must preserve path data across time; only transforms may change unless deformation is explicitly part of the mechanism.
- Public progress APIs must clamp finite values and handle `NaN`, infinities, and out-of-range input deterministically.

## Quantitative accuracy levels

Every example must declare one level:

- **Exact computational model:** the animation is generated directly from the stated formula.
- **Parameterized engineering model:** dimensions and transitions follow a declared simplified mechanism.
- **Qualitative teaching schematic:** topology and causal order are accurate, but field strength, force, material deformation, or optical behavior is not solved numerically.

Never present a qualitative schematic as a manufacturing drawing, finite-element simulation, optical prescription, or field solver.

## Runtime contract

### Time-unit contract

`window.DURATION` is expressed in **seconds**, while `performance.now()` is expressed in **milliseconds**. The runtime must convert exactly once:

```js
const durationMs = window.DURATION * 1000;
progress = ((performance.now() - startTime) % durationMs) / durationMs;
```

Pause/resume must use the same unit:

```js
startTime = performance.now() - progress * durationMs;
```

A deterministic `setProgress()` test does **not** validate real autoplay timing. Browser QA must measure progress over real elapsed wall-clock time and reject animations that run too fast, too slowly, or jump after resume.

### Portable package contract

Build and QA tools must resolve paths from their own file location, for example:

```python
ROOT = Path(__file__).resolve().parents[1]
```

Hard-coded `/mnt/data/...`, home-directory, repository, or machine-specific roots are forbidden. The gallery must be tested for broken relative links after packaging.

## Deterministic API contract

Each example should expose:

```js
window.Explainer = {
  setProgress(progress01),
  play(),
  pause(),
  restart(),
  qa()
};

window.__EXPLAINER_READY__ = true;
```

`qa()` must return:

```js
{
  topic: "mechanism-name",
  checks: {
    invariantName: true
  },
  metrics: {
    measuredValue: 0
  }
}
```

Do not hard-code all checks to `true`; derive them from current state or generated geometry.

## Independent-oracle rule

`window.Explainer.qa()` is useful instrumentation, but it is not sufficient evidence by itself. A renderer can be internally self-consistent and still teach the wrong thing.

The external QA script must independently inspect rendered DOM/SVG geometry or recompute the expected relation without trusting the page's boolean result. Examples:

- compare the visible de Casteljau second-level segment with independently measured D and E points;
- transform the actual HDD head center from the DOM and compare it with the claimed model coordinate;
- verify the displayed rolling-shutter object position is generated from the current row time;
- verify a physical aperture stop contains a real gap matching the light cone;
- verify sound-wave fronts propagate away from the source rather than merely inheriting the cone translation.

## Required QA layers

### A. Factual QA

- Exact technology variant is named.
- Parts and labels match that variant.
- Cause and effect are in the correct order.
- Simplifications are visible to the reader.

### B. Geometric QA

- No unintended clipping or overflow.
- Centers, pivots, contact points, and shared openings remain aligned.
- Rigid parts do not deform.
- Flexible parts preserve compatible topology across path morph states.
- Labels remain legible at the target viewport.

### C. Temporal QA

Inspect every distinct state class and at least five exact progress values:

- rest;
- early transition;
- midpoint or actuation;
- late transition or return;
- final settle or loop close.

Verify that motion is visible and the loop closes without residual displacement.

### D. Numerical QA

Examples:

- Gaussian weights sum to 1 and remain symmetric.
- Bézier de Casteljau and Bernstein evaluations agree.
- LCD transmission remains within [0,1].
- Rolling-shutter row time increases monotonically.
- Aperture satisfies `N × D = f` within tolerance.
- Head, slider, or beam positions remain within structural bounds.

### E. Browser QA

- Measure actual autoplay progress over a measured wall-clock interval and compare it with the declared duration. Never assume a requested timeout lasted exactly that long; record `performance.now()` before and after the interval.
- Pause for a measured interval and assert negligible drift.
- Resume from a non-zero scrubbed progress and assert continuity instead of a jump to the beginning.
- Exercise the real range-input event, not only the JavaScript API.
- Check every gallery link exists inside the packaged artifact.
- No console or page errors.
- `prefers-reduced-motion` produces a readable state and leaves no active `requestAnimationFrame` loop.
- The deterministic API works, and real-time playback independently works.
- The progress slider displays exact states.
- Screenshots and contact sheets are generated from browser-computed geometry and styles. The exporter must include a visible paper background and reject fully transparent, fully black, or blank captures before using pixel similarity.
- Desktop and mobile layouts have no unintended document overflow.
- SVG has a title, description, image role, named controls, visible keyboard focus, no duplicate attributes, and no duplicate IDs.

## Rejection conditions

Reject and revise when any of these occur:

- research is missing or based only on a screenshot;
- a part is invented to fill visual space;
- incompatible mechanism variants are combined;
- flexible material is animated as a rigid translation;
- the entire apparatus floats while the causal variable stays static;
- the final screenshot looks correct but intermediate states are wrong;
- a loop does not return to its rest geometry;
- numerical claims are not computed from the displayed model;
- a user asks to revise the HTML or Skill and receives only a generated image;
- success is claimed from a single similarity score;
- the visual QA exporter produces blank, transparent, or unstyled captures;
- a migration or build tool is not idempotent on an already-patched package;
- old versioned QA scripts remain available and can be mistaken for the current validator.

## V5.2 validation suite

Open `examples-v5/index.html` for ten research-backed test cases:

1. Mutual-capacitance touchscreen.
2. Gaussian blur.
3. Cubic Bézier / de Casteljau.
4. Rasterization and coverage antialiasing.
5. CRT electron beam.
6. Hard disk seek and rotational latency.
7. Idealized TN LCD polarization control.
8. Rolling-shutter row timing.
9. Low-frequency dynamic loudspeaker.
10. Iris aperture and f-number.

Read `research/ten-principles-v5.md` and `qa-v5.2/AUDIT.md` before claiming the Skill is accurate for a new domain.


## V5.1 audit lessons

The V5 self-review found several failure modes that now count as rejection conditions:

1. **Milliseconds/seconds mismatch:** the screenshots looked correct under `setProgress()`, while autoplay completed a nominal five-second cycle in only a few milliseconds.
2. **Stale QA target:** the QA script used a hard-coded external directory and could report success for files other than the packaged files.
3. **Self-fulfilling checks:** page code calculated both the picture and its own claimed invariant without an independent DOM or formula oracle.
4. **Missing visual construction:** the Bézier equation was correct but the second de Casteljau interpolation layer was not drawn.
5. **Disconnected geometry:** HDD read status used a hard-coded angle rather than the actual rendered head and sector alignment.
6. **Disconnected timing:** rolling-shutter scene motion and captured skew used separate position formulas, and the captured result appeared complete before scanning finished.
7. **Decorative physical impossibility:** the aperture side view showed light crossing a solid stop; the speaker's wave arcs rode with the cone instead of propagating.

A future revision must rerun `tools/build_v5.py` from a copied package directory and execute `tools/run_qa_v5_2.py` before release.


## V5.2 adversarial-audit lessons

The second review found additional classes of false confidence that now count as rejection conditions:

1. **Endpoint-only QA:** a cyclic renderer can look correct at one probe while failing at rest, return, or wrap. Evaluate `qa()` across all state classes and a dense progress grid.
2. **Semantic loop mismatch:** a tiny pixel threshold can hide an actuator, packet phase, or status label jumping at `1 → 0`. Compare the full animated SVG attribute/text snapshot at both endpoints.
3. **Blank visual oracle:** a transparent or CSS-variable-incompatible export can render as a black image; two identical blank captures then produce a perfect MAE. Inline browser-computed styles, add a paper background, and inspect the contact sheet.
4. **Assumed test duration:** `waitForTimeout(300)` may take longer under load. Timing QA must use measured browser timestamps and synchronize to an animation frame before sampling.
5. **Paused CPU leak:** a visually paused animation can still schedule RAF forever. `pause`, manual scrubbing, and reduced-motion must cancel the loop and keep render counts stable.
6. **Rigid/flexible topology error:** a speaker cone may move while its outer frame stays fixed; surround and spider flex. Moving the whole assembly as one group is a mechanism error even when the waveform looks attractive.
7. **Rigid blade deformation:** an iris blade is a rigid lamella. Its path data must remain invariant while transforms change. An analytically displayed entrance-pupil circle must be explicitly labeled as equivalent, not presented as proof of exact blade linkage geometry.
8. **Kinematic path oversimplification:** a CRT beam should be straight before the deflection field, curved inside it, and straight after it in the simplified model. A single arbitrary cubic curve obscures the causal region.
9. **Build migration drift:** patch scripts must be idempotent, and a clean copied package must regenerate byte-identical example HTML.
10. **Stale validators:** old QA entry points that target obsolete versions must be removed from the release package.

The release command is now `python tools/run_qa_v5_2.py`; it isolates browser workers, saves per-example partial results, performs a separate wall-clock audit, then aggregates the final report.

## Remaining scientific boundaries

Passing browser QA does not upgrade a teaching model into an engineering simulation. Keep these boundaries explicit:

- mutual-capacitance field lines are qualitative unless derived from an electrostatic solver;
- CRT beam motion is kinematic unless derived from electron optics and magnetic-field equations;
- the TN LCD example is an idealized polarization model, not a full Jones-matrix, birefringence, or response-time simulation;
- HDD motion omits servo dynamics, flying height, platter vibration, and controller behavior;
- the loudspeaker example is a low-frequency quasi-static diagram, not a Thiele–Small or acoustic pressure model;
- the iris example explains aperture ratio, not a complete optical prescription or entrance-pupil magnification model;
- stylized anatomy or hand contact must not be presented as biomechanically validated unless a dedicated contact model and references are supplied.
