# Independent review of Casai 6D input composition

Review the implemented input-composition contract. Find missed defects, unnecessary work and opportunities for a simpler public contract or internal design. Freeze the requested revision or current HEAD and record its SHA, dependency versions and any candidate patches. Follow adjacent features where a 6D call crosses them. Keep experiments in a private copy. Use local fixtures and mock providers by default.

## Establish the surface independently

Start with `AGENTS.md` and the [6D contract](streaming-modifiers-plan.md#deliverable-d-input-composition). Build an initial map from two directions. From the public exports, types and [component matrix](matrix/README.md), list what callers can supply and through which entry points. From actual SDK requests, Cascada bindings, tool consumers and resumed histories, trace which values arrive and who put them there. Search for callers outside the original implementation diff. Record any path that appears in only one inventory.

Use these rows to check your map. Add anything the independent inventories uncover.

| Surface | What to follow |
| --- | --- |
| Call and configuration resolution | Positional source versus context, named `.run()`, configured and inherited inputs, call-time overrides and function/script/template preparers. Identify when defaults, transforms and private bindings take effect. |
| Selected media | Follow an actual producer result into its next consumer. Cover images and masks, URLs, generated files, serialized payloads, File/Blob, ordinary and prepared audio, and explicit recording uploads. Check representation, metadata and reads at the receiver. |
| Attachments and continuation | Follow LLMAgent and Decision tagged parts, including tool-result files, through preparation and hooks. For LLMAgent also inspect native generate/stream requests, retained history and `resume()`. Track order, identity, provider options and hook replacements. |
| Collections | Follow readonly embedding batches, reranking documents and nested JSON, plus outer prompt and image lists. Check inferred result types, element identity, mutation and copies at the boundary that needs them. |
| Tools and composition | Exercise tools with zero public arguments across eligible families, including Template and Script. Compare direct calls, SDK descriptor execution and Cascada injection. Check inherited and cleared schemas, required inputs, callback values and parse counts. Inspect what reaches the model and what stays in trusted bindings. |
| Stream and result ownership | Trace the original producer through capability checks, first demand, acceptance, completion and release. Include audio iterables, Web/Node streams, speech text, completed and incremental results, and overlapping calls on one configuration. |

Across media inputs, interrupt a pending read and observe what late completion can change in a hook, a model request or a sibling call. Compare runtime behavior with consumers compiled against source and emitted declarations in both optional-property modes. Check Node, browser, package exports and executable guide examples where their boundaries differ. Inspect the installed SDK or Cascada implementation for delegated behavior. Identify candidate-only behavior and release gates.

## Choose probes that can teach you something new

Write down a falsifiable prediction from your map before opening the [review reconciliation](phase6-implementation.md#phase-6-review-reconciliation-on-december-2-2026), [frozen reports](phase6-implementation.md#frozen-candidate-reports-on-december-3-2026) and reviewer ledger, if available. Past failures exposed gaps between acceptance and first read, mutation between an event and later use, and duplicate work behind a correct result. Try one of those mechanisms at a different boundary. Use settled decisions as controls. A completed transcription waits for cleanup and returns its transcript if cleanup alone throws. A selected headerless PCM speech result requires a complete source layout on `.loadsAudio`.

Sweep every row on every pass. Choose one consequential boundary where evidence is weak and another path that previous reports barely examined. Look for branches selected by two independent facts, values interpreted by several layers, or tests that end before the next consumer sees the result. Hold the logical input fixed and vary how it reaches the consumer. Reopen a familiar finding when a changed assumption, new consumer or failing control gives a reason. Start the next pass from a different entry point or work backwards from a downstream consumer.

For example, a tool whose schema transforms its input can return the expected final text even if it parsed twice. Counting transformations and capturing the provider's input can distinguish direct, descriptor and injected paths. Choose your own probe from the map. A representative case may cover several forms when you can show they share the relevant implementation and contract.

## Challenge the design and measure the cost

Choose a real workflow and sketch the smallest implementation you would write today. Identify who first knows each fact and who needs it later. Trace one actual 6D change across the places that had to change together. Could one owner express the rule? Does an existing abstraction force unrelated callers through special cases? Trial a deletion, a move to an existing owner, or an end-to-end rewrite of that workflow. Exercise the affected callers and the case most likely to justify the present design. Record which decisions, branches, state or caller steps disappear, any migration cost, and what the counterexample taught you if the trial fails.

For correctness, use an independent expectation such as the direct SDK call, the authored payload or the documented hook contract. Observe the first divergence and include a neighboring control that should still work. For optimization, compare baseline and trial on the same workload. Measure the cost the caller pays, such as getter reads, bytes copied, provider invocations, time to first usable output, or compiler instantiations. Verify the counter can detect the work. Include a common small input alongside a stressing case when scale matters.

## Report and close

Lead with findings ranked by caller impact. Give each distinct cause its source location, affected public call, expected and observed behavior, replay command, control and proposed correction. State the measured benefit or concrete maintenance burden for design findings. Identify dependencies and genuine contract choices separately, with a caller example for each viable choice. Cross-reference earlier findings when the cause recurs.

Include a compact coverage table with the entry point and downstream observation for each row. Distinguish fresh probes, applicable earlier evidence, reasoned exclusions and unverified paths. Follow the [review process](review-process.md) and [test workflow](../tests/README.md#where-the-time-goes). Close after a fresh whole-surface pass from a different direction finds no new important issue. Report any material gap and what would resolve it. A review can finish with zero new findings.
