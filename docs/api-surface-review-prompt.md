# Independent Review of Casai's Public API Surface

Perform an evidence-backed, first-principles audit of Casai's entire public API surface. Keep the repository read-only and verify it is unchanged when finished. Run probes, compiled consumer checks and trial refactors in a private disposable copy using mock providers by default. Deliver the report in chat unless asked to write a new record under `docs/`.

**Pin the baseline first.** Freeze the requested revision or current `HEAD`. Record its SHA, included working-tree changes and untracked files, installed versions of `ai`, `@ai-sdk/*`, `cascada-engine`, `zod` and TypeScript, and the compiler actually invoked. Identify any locally modified dependency used in a probe. To attribute a regression to an uncommitted change, compare clean `HEAD` and the frozen tree with the same probe, dependencies and compiler settings.

**Compatibility stance.** Casai is an active 0.x library with no released backwards-compatibility commitment yet ([README.md](../README.md), [plan.md](plan.md)). Public changes still carry migration cost across plans, the matrix, guides, tests and downstream apps: weigh concrete caller benefit against churn, type complexity and ongoing maintenance rather than treating every breaking change as either free or forbidden.

## Phase 1: Establish the Surface Independently and Derive First Principles

Before reading the guide, dispatch code or prior reviews, pick two or three realistic tasks across distinct families (for example, a prepared component, a tool, and a media or streaming call) from the public names and types. Write the shortest call you would naturally try for each and predict what reaches the recipient. Keep those predictions for the ergonomics pass. Then build independent inventories from the package and the documentation and report discrepancies between them.

1. **Package and code inventory:** Inspect [package.json](../package.json) (`exports`, including type-only `./dist/*` paths, and `#...` conditional `imports` for Node versus browser), [src/index.ts](../src/index.ts), [factories.ts](../src/factories/factories.ts) (`create`), [component-factory.ts](../src/factories/component-factory.ts), [modifiers.ts](../src/config/modifiers.ts), all factory modules in `src/factories/*`, public type definitions in `src/types/*`, exported utilities ([streams.ts](../src/streams.ts), [loaders.ts](../src/loaders.ts), [audio.ts](../src/audio.ts), [preparation.ts](../src/audio/preparation.ts), [prompt-schema.ts](../src/renderers/prompt-schema.ts), [errors.ts](../src/errors.ts), [approvals.ts](../src/runtime/approvals.ts)), and the internal runtime modules that shape public behavior (such as [augment-result.ts](../src/runtime/augment-result.ts), [llm-agent.ts](../src/runtime/llm-agent.ts), [component-call.ts](../src/runtime/component-call.ts), [coded-component.ts](../src/runtime/coded-component.ts) and [execution.ts](../src/runtime/execution.ts)). Do not hard-code factory counts or method lists—derive them from actual exports and `create`.
2. **Plans and user documentation inventory:** Read [AGENTS.md](../AGENTS.md), [README.md](../README.md), the user guide ([documentation.md](matrix/documentation.md)), the [component matrix](matrix/README.md), [components.js](matrix/reference/components.js), [MAINTENANCE.md](matrix/MAINTENANCE.md), the roadmap ([plan.md](plan.md)) and the owning feature plans ([streaming-modifiers-plan.md](streaming-modifiers-plan.md), [voice-agent-client-plan.md](voice-agent-client-plan.md), [video-generator-plan.md](video-generator-plan.md)).
3. **Backing runtimes:** Inspect the installed `node_modules/ai` and `node_modules/cascada-engine` declarations and implementations directly. Never rely on memory of older SDK or engine releases.

From this evidence, articulate Casai's **first principles** (the load-bearing properties that make the API coherent and worth keeping) separately from **design choices** (specific helpers, modifiers, result additions or call conventions whose caller benefit you will test rather than assume).

## Phase 2: Audit Across Seven Lenses

Sweep all seven lenses across the inventory. If work is delegated, share the inventory and reconcile the observations in one report. Use existing tests to map what is already covered, then aim custom probes at uncovered branches, failure paths and cross-feature interactions. Look for an interaction the examples below miss and ask what observation would change your judgment. One probe can cover several forms when they share the relevant dispatch branch and contract; avoid leaving any distinct dispatch branch or target environment only `source-inspected` without recording it as an open gap.

### 1. AI SDK and Cascada Delegation vs. Reinvention

- For each wrapper, inspect the installed runtime's types, implementation and relevant tests. Look for native results, events or capability signals that already supply the fact Casai reconstructs. Check availability at Casai's supported dependency floor before proposing a deletion.
- Scan options, result fields and capabilities on the installed `ai` and `cascada-engine` APIs that Casai forwards wholesale. Check whether any new or stateful native feature breaks Casai's invariants (reusability, history, cancellation, error boundaries) or retires an existing workaround or plan prerequisite.
- For a workaround or any surprising wrapped behavior, run the same fixture through the bare runtime and Casai. Pair an affected route with one that should retain native behavior. Vary one detail, such as a no-op hook or a provider renamed by middleware. For streaming, delay a chunk or make a parser fail. Compare handle timing, partial delivery and the outcome when the caller awaits only the final result, and separate Casai-introduced regressions from inherited native behavior.
- Challenge conveniences such as `resume()`, lazy `messageHistory`, stream helpers and tool projections. Identify the caller who needs each addition and what it costs a caller who uses only the native result.

### 2. Statelessness, Lifecycle and Ownership

- Trace who owns each execution, result view, stream lock, abort signal and cleanup. Check what components, `Config` fragments, bindings, renderers, loaders, workers and live-input registries share across calls, including whether mutating caller-supplied objects/arrays or returned views leaks across invocations or corrupts shared defaults.
- Observe the original producer when a consumer cancels before its first read and while a read is pending. Pair an already-open source with a repeatable iterable that starts on demand. Count reads and releases, and check what a second caller can still consume.
- For reusable state, try a transient failure followed by a retry on the same binding and on a fresh one. For a handle supplied through shared configuration, compare overlapping calls with independent handles. Follow state keyed by an identifier across the turn or session where its ownership ends.

### 3. Cross-Component Universality vs. Justified Specialization

Compare each factory and `Config` for its main input, source and delivery modifiers, positional order and `undefined` placeholders, `.run()` overrides, fixed settings and extra methods. Compare ordinary results, streaming views and tool projections including `toModelOutput`. Where similar names or calls behave differently, show who would benefit from a uniform rule and who depends on the distinction. A completed audio call, for example, can still need incremental input.

### 4. Elegance, Conceptual Budget and Real-Workflow Ergonomics

- Follow a real workflow through the README, guide, matrix and IDE completions. For a caller swapping an LLM and coded implementation, try both consuming the value and retaining history or usage. [Workflow example](matrix/articles/change-implementation-keep-workflow.md)
- Exercise the call you predicted. Pass the same harmless user or model input positionally and through its named data field on a configured or inherited component. Give source, data and trusted bindings distinguishable values. Record what TypeScript accepts and what the receiver observes. When a documented shortcut is surprising, show the legitimate override a change would displace.
- Inspect a tool's application or Cascada result and the content sent back to the model. What can each recipient do next? Measure a representative serialized payload if its size motivates a change. For a workflow error, try catching the original failure through the public call, including concurrent failures where the runtime groups them.

### 5. Composition, Boundary Integrity and Runtime Parity

- Trace real multi-component compositions across TypeScript and CascadaScript: `Config` inheritance/spreading/unions, passing component outputs directly into downstream components, Node versus browser parity (including `#...` conditional imports and optional `node-av`), and boundaries between model arguments, application inputs, trusted `toolsContext` and executable sources.
- Work backwards from a downstream observation. For a saved conversation, compare the input, the turns actually delivered during execution, the saved history and the next request after resuming. For media, feed the producer's actual result to the next component and inspect what arrives. Pair TypeScript calls with untyped JS boundary inputs (such as `null`, omitted required fields, plausible wrong option names or incompatible capabilities) to verify validation runs before reading media, opening streams or dispatching work, and raises the expected stage error (`ConfigError`/`ValidationError`) rather than a raw `TypeError` or silent fallback to default bindings.
- Reconcile the code inventory against [components.js](matrix/reference/components.js) and [documentation.md](matrix/documentation.md) to catch documentation drift, missing forms or undocumented behavior.

### 6. Package Exports and TypeScript Surface

- Compare IDE completions for `create` and root imports with the export inventory. Resolve type-only `./dist/*` paths and conditional `#...` imports in their target environments. Check vocabulary coherence: public type names, generic parameters and literal-union keys should align with current modifiers, methods and native SDK terminology rather than leaking retired concepts or internal modes. For a missing public type, show the annotation a consumer needs to write. [Export map](../package.json) · [Root exports](../src/index.ts)
- Take an inferred configuration and a publicly annotated or union-typed one through the matching factory. Invoke each resulting component directly and through `.run()`. Compile a neighboring invalid combination as a control for any proposed widening. Where Casai reuses an SDK type name, try a caller that uses explicit native type arguments.
- Install packed Casai in a library that exports inferred components or config fragments. Emit its declarations and consume them from a separate application with only declared dependencies visible. Exercise that whole path under default resolution and `casai-source`, with exact optional properties both off and on. [Declaration fixture](../tests/fixtures/component-declarations.cjs) · [Packed consumer fixture](../tests/fixtures/phase2-package-consumer.cjs)

### 7. Forward Fit with Planned Phases

- Check whether planned surfaces—[VoiceAgentClient](voice-agent-client-plan.md), [VideoGenerator](video-generator-plan.md), Phase 9 Cascada native streaming, Phase 10 inherited deadlines and Phase 11 out-of-order streaming ([plan.md](plan.md))—fit the existing universal model cleanly or expose structural strain in today's API.
- Take a user action such as Stop through a planned nested workflow. Identify what would observe it, when the underlying work would end and which dependency must supply that behavior. Label predictions separately from observations of today's equivalent workflow.

## Evidence Bar and Reconciliation

For each high-impact finding, cite a runnable repository test or include a self-contained probe a reader can replay against the pinned baseline. Give the expected outcome, the observation at the receiver and a nearby working control.

- **Runtime and cost.** Cite an applicable test or run a focused mock. Hold a chunk or promise open to distinguish first usable output from completion. For scaling claims, count operations over increasing input sizes. Limit a parity claim to the providers, result views and environments exercised. A browser bundle establishes module resolution. A browser runtime claim needs an executed browser call.
- **Types and packaging.** Compile consumer probes against emitted declarations and source where relevant with `exactOptionalPropertyTypes` both off and on. Capture the inferred type or exact diagnostic. For compiler-cost claims, compare import, first-use and marginal instantiations against the maintained budgets for that workload. Run memory-heavy checks sequentially. [Factory cost fixture](../tests/fixtures/phase2-factory-cost.cjs)
- **Delegation.** Cite the exact file and symbol in the installed SDK or Cascada for a native behavior claim. Before calling a behavior a Casai defect, run the same input on the bare runtime to confirm whether it is a Casai-introduced regression (identifying the first observable difference) or inherited upstream behavior (which belongs in the Upstream Watchlist unless Casai promises to shield callers from it). Upstream Cascada edits require explicit user approval.

**Trial the smallest fix for the most consequential findings.** Prefer deletion, native delegation or a change at the layer that already has the information over new wrappers, options or type machinery. For a design problem, sketch the call you would choose starting fresh and compare it with the existing named or native call. In the disposable copy, exercise the original failure and the legitimate caller most likely to break under the proposal. Report which code, state or caller steps disappear, why simpler alternatives (including docs-only) do or do not suffice, the migration cost and any counterexample that changes your recommendation. Label each remedy as trialed or proposed.

**Reconcile after forming your independent view.** Check findings against the recorded decisions and their original rationale.

- [api-usability-review.md](api-usability-review.md)
- [config-modifiers-review.md](config-modifiers-review.md)
- [configuration-mixing-review.md](configuration-mixing-review.md)
- [whole-implementation-review.md](whole-implementation-review.md)
- [phase2-public-api-proof.md](phase2-public-api-proof.md)
- Settled rules in [plan.md](plan.md) and [streaming-modifiers-plan.md](streaming-modifiers-plan.md)

Classify each finding as **new**, **already recorded** or **reopens a decision**. A newly demonstrated caller consequence can reopen an intentional rule even when code and guide agree. Cite what the earlier choice protected and what the new evidence changes. Label evidence as **exercised**, **source-inspected**, **reasoned** (a prediction) or **open** (a material check is missing).

## Stopping Rule

Follow the [review process](review-process.md) and [test workflow](../tests/README.md#where-the-time-goes). Sweep the whole relevant surface on every pass. On the fresh pass, work backwards from a different consumer and challenge an earlier favorable conclusion by changing the assumption its control depended on. Close when a fresh whole-surface pass finds no new important issue. A review can finish with zero new findings.

## Report Structure

Rank findings by the consequence for a credible caller and how easily that caller can detect or recover from it. For a release blocker, name the broken workflow or failing acceptance gate.

1. **Baseline and Scope** — Commit SHA, uncommitted files included, installed runtime versions, and any discrepancies found between the package/code inventory and the matrix/docs inventory.
2. **Decisions and High-Leverage Findings (Ranked by Caller Impact)** — Give the evidence, recommendation and owner for each finding.

   - The public call, exact file/symbol references, evidence level and disposition.
   - Current vs. proposed caller code (for genuine design tradeoffs, show a caller example for each viable option).
   - The smallest remedy tried or proposed, why simpler alternatives do or do not suffice, its strongest counterexample, the tradeoffs for callers and maintainers, and a clear recommendation.
   - Whether the fix follows the existing contract or needs a decision in the owning plan and affected matrix or guide section.
3. **Code, Plan and Documentation Disagreements** — Separate clear defects to fix from real contract tradeoffs requiring a user decision (with per-option caller examples, per [AGENTS.md](../AGENTS.md)).
4. **Minor Inconsistencies and Polish** — Compact table (one line per item: surface, issue, suggested fix, disposition). No padded code blocks.
5. **First Principles, Strengths and Intentional Asymmetries Verified** — What held up under scrutiny and should be preserved, including asymmetries defended by concrete counterexamples.
6. **Upstream Watchlist** — Cross-referenced with [phase6-ai-sdk-bugs.md](phase6-ai-sdk-bugs.md); for each `ai` or `cascada-engine` gap, name the exact Casai workaround that an upstream fix would let Casai delete.
7. **Cross-Component Consistency and Coverage Matrix** — Compact table covering every discovered factory, `Config` and package entry point, with downstream observation and verification status (`exercised` / `source-inspected` / `reasoned` / `open`). Distinguish compiled examples from executed workflows and name each material gap with the check and milestone that would close it.
