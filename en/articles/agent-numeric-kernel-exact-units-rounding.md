---
title: "Exact Numbers Are Not Correct Investments: A Numeric Kernel for Units, Rounding, and Residuals"
description: "The Numeric kernel: exact decimal strings, explicit dimensions, signed rounding, comparisons, residuals, and separation from financial-method authority."
readingBrief:
  takeaways:
    - "Preserve original numeric precision and input eligibility. JSON parsing can turn a non-integer into an apparently valid integer; later checks cannot recover the source value."
    - "Declare rounding rules and record the difference: 2.055 to 2.06 leaves 0.005. Negative ties also follow the declared rule."
    - "Three weights of exactly 0.333 do not total 1. Report the conflict instead of hiding it through formatting."
    - "The kernel handles arithmetic; business modules choose formulas, dates, and conditions. Exact calculation does not validate an investment judgment."
  appliesTo:
    - "Implementing reproducible amount, share and weight calculations with unit checks, rounding differences and conflicting constraints."
  notFor:
    - "Deciding whether an investment is sound, data is current or a trade executed. Exact arithmetic cannot establish those facts."
---

# Exact Numbers Are Not Correct Investments: A Numeric Kernel for Units, Rounding, and Residuals

> **Public implementation and scope:** Fundlix v2.2.2’s [Calculation contract](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/core/calculation.mts) explicitly uses IEEE-754 binary64 while preserving its calculation method and result binding. An exact-decimal Numeric kernel is a separate design responsibility, not a claim that every public calculation uses arbitrary precision. The [related tests](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/test/calculation-contract.test.mjs) verify the earlier contract. Original-number validation is implemented separately in public [PR #1044](https://github.com/hpoenixf/fundlix/pull/1044).


A financial research agent returns **CNY 2.06**. Its arithmetic may be reproducible even when the investment meaning is wrong: shares and net asset value might refer to different dates, different currencies might have been combined, or a fee already reflected in NAV might be deducted again.

Two responsibilities must remain separate. **The Numeric kernel** guarantees a deterministic operation for specified decimal inputs, units, and rounding policies. **The deterministic investment calculation module and other domain modules** select formulas, determine input eligibility and denominators, and decide what the financial result actually means.

This is a mechanism-level account of the Numeric module and its interface. All values are synthetic. Focused arithmetic tests do not certify the correctness of real fund-research methods.

## 1. The input must preserve its meaning

**Figure 1: The Numeric kernel must not invent missing financial prerequisites.**

~~~mermaid
flowchart TD
    A[Source data and original precision] --> B[Domain Owner selects object, time and method]
    B --> C{Unit, scale and operation binding explicit?}
    C -- No --> X[Reject local operation with reason]
    C -- Yes --> D[A33 exact decimal operation]
    D --> E[Return exact, rounded and residual]
    E --> F[Domain Owner checks business constraints]
    F --> G[Result retains identity and limitations]
    G --> H[Model interpretation and original Publication]
~~~

### The number changed before arithmetic began

An emergency-fund calculator might require every monetary amount to be expressed in whole cents. Parsing the JSON and applying `Number.isSafeInteger` to each amount sounds sufficient. Try this:

~~~js
const raw = '{"amountCents":9007199254740990.1}';
const { amountCents } = JSON.parse(raw);
console.log(amountCents); // 9007199254740990
console.log(Number.isSafeInteger(amountCents)); // true
~~~

The original amount was not a whole number of cents. By the time JavaScript received the value, the fractional part was gone. The integer check answered its own question accurately, but could no longer inspect the original precision.

This is not limited to very large amounts:

| Original JSON number | Parsed JavaScript value | Ordinary integer check | Strict whole-cent contract |
| --- | ---: | --- | --- |
| `9007199254740990.1` | 9007199254740990 | Pass | Reject |
| `1e-400` | 0 | Pass | Reject |
| `-1e-400` | -0 | Pass | Reject |
| `12.00` | 12 | Pass | Accept |
| `1.2e1` | 12 | Pass | Accept |
| `0e-400` | 0 | Pass | Accept |
| `9007199254740992` | 9007199254740992 | Reject | Reject |

Three questions matter: Is the original JSON text valid? Does the numeric token represent a mathematical integer? Can that integer be represented accurately within the chosen numeric type and business range? Checking only the third condition loses information needed for the first two. This is a practical implication of the numeric interoperability limits in [RFC 8259, Section 6](https://www.rfc-editor.org/rfc/rfc8259#section-6).

### Preserve an existing numeric interface

A new interface can require decimal strings such as `"amountCents":"1200"` and parse them explicitly. That preserves the original value, but producers, validators and serialization rules must agree on the contract.

Changing an established JSON number field to a string can break existing consumers. Modern ECMAScript’s [JSON.parse reviver](https://tc39.es/ecma262/multipage/structured-data.html#sec-json.parse) provides `context.source` for relevant primitive values, allowing applications to inspect both the source token and its converted value.

Fundlix addressed this in its [annual recurring bill calculation, PR #1030](https://github.com/hpoenixf/fundlix/pull/1030). [PR #1044](https://github.com/hpoenixf/fundlix/pull/1044) then extracted a [shared original-integer validator](https://github.com/hpoenixf/fundlix/blob/c5a59097be895913835f7954e6eadb44c3814f23/src/core/json-integer.mts) for emergency reserves, deposit maturities and commuting costs.

The mathematical idea is straightforward: remove the decimal point to obtain an integer coefficient d, combine the exponent and decimal position into a scale s, and express the value as d × 10ˢ. For negative s, d must have enough trailing zeros for the original value to be an integer. That is why `1.2e1` can pass while `1e-400` must not pass merely because it converted to zero. Whether a field allows negative values, is required, or has an eligible unit remains a domain decision.

Risk statistics and approximate models can use floating point with explicitly declared precision and tolerances; whole-cent settlement may require a stricter input contract. Switching to BigInt or an exact arithmetic library after the original digits have gone cannot recover them.

An exact-decimal contract can instead carry a **decimal string**, with an explicit rounding rule:

~~~json
{
  "quantity": { "value": "137", "unit": "CNY" },
  "factor": { "value": "0.015", "unit": "ratio" },
  "rounding": { "scale": 2, "mode": "half-toward-positive-infinity" }
}
~~~

This input does not establish that a 1.5% fee applies to any real fund. Selecting a fee is a domain decision.

## 2. Precision, units, scales, and methods are distinct

| Dimension | Example | Owner of the decision |
| --- | --- | --- |
| Numeric representation | 2.055, 1e-400 | Numeric retains decimal precision and exact comparisons |
| Unit | CNY, USD, shares:fund-A | Source/domain declares it; Numeric rejects incompatibility |
| Ratio scale | 0.25 ratio, 25 percent | A versioned domain contract converts explicitly |
| Method and denominator | Return, fee, NAV valuation | Domain Owner chooses; Numeric does not |
| Settlement/display precision | Two decimals, currency quantum | Domain selects policy; Numeric applies it |

Same-unit addition and subtraction are permitted; CNY and USD must not be silently combined. Multiplying shares by per-share NAV requires an explicit dimensional binding: **shares:fund-A × CNY/share:fund-A → CNY**. Numeric does not infer fund identity, retrieve an exchange rate, or validate the freshness of source data.

Percentage-point conventions are especially error-prone. A 0.02 decimal difference may represent 2 percentage points under its method contract. A source already reporting 2 percentage points must not be multiplied by 100 again.

## 3. Rounding is a policy, not a cosmetic format

The synthetic multiplication 137 × 0.015 is **CNY 2.055**. Applying an explicit two-decimal policy with the declared tie direction produces:

~~~json
{
  "exact": { "value": "2.055", "unit": "CNY" },
  "rounded": { "value": "2.06", "unit": "CNY" },
  "roundingResidual": { "value": "0.005", "unit": "CNY" }
}
~~~

The residual here means **rounded minus exact**, so it is positive CNY 0.005. This is a visible rounding effect, not an arithmetic error.

Negative values reveal the significance of the tie rule. The bounded implementation uses half-toward-positive-infinity, so **−10.075 → −10.07** at two decimal places, rather than −10.08. That is correct for its declared rule, not a universal financial rounding convention.

Computing exactly, applying a domain-selected settlement policy, and formatting last generally differs from rounding each intermediate step.

## 4. Display rounding must not erase exact comparison

Both 1.00 CNY and 0.999 CNY might display as 1.00 at two places, yet the first remains strictly greater by **0.001**. A tiny positive decimal such as 1e-400 also must not be treated as zero merely because a conventional number conversion loses it.

“Remaining cash must not become negative” is a domain constraint. Numeric compares chosen same-unit values; the domain decides which values to check, whether a tolerance exists, and which local business action is rejected.

## 5. A residual can reveal impossible constraints

**Figure 2: Explanatory prose cannot repair mutually inconsistent strict constraints.**

~~~mermaid
flowchart TD
    A[Domain specifies targets and constraints] --> B[A33 computes and compares exactly]
    B --> C{Conservation and constraints satisfied?}
    C -- Yes --> D[Retain deterministic result]
    C -- No --> E[Return difference and affected fields]
    E --> F{Domain has explicit tolerance or repair policy?}
    F -- Yes --> G[Domain adjusts locally and recomputes]
    F -- No --> H[Report infeasibility or missing condition]
    D --> I[Model explains but cannot grant approval]
    G --> I
    H --> I
~~~

Suppose a synthetic allocation has three weights each constrained to **exactly 0.333**, and their total must also be **exactly 1**. Exact summation yields 0.999, leaving **0.001**. This is not a floating-point error, nor can rendering three values as 33.3% repair it.

Which bucket absorbs the remainder? May cash change? What tolerance is allowed? Those are portfolio-domain decisions. Numeric returns exact values and differences. When strict constraints conflict, the local outcome must remain infeasible rather than pretending conservation holds.

Two more cases expose the same boundary: accurate multiplication with an unknown holding date does not establish an eligible current valuation; a reproducible hypothetical fee is not a verified debit, and fees already contained in NAV must not be deducted again without an explicit accounting basis.

## 6. Why a global Financial Metrics Manager is not the answer

Some financial operations require exact money amounts. Statistical methods such as covariance estimation can still use bounded floating-point calculations with declared samples and tolerances. Forcing every metric into Numeric would make it understand product terms, return conventions, currency, source authority and trade eligibility—an interface nearly as complex as the implementation.

| Module | Owns | Does not own |
| --- | --- | --- |
| Exact numeric operations | Exact arithmetic, units, rounding and residuals | Formula selection or source authentication |
| Isolated analysis | Sandbox, bound inputs and actual script execution | Declaring investment correctness from execution |
| Deterministic investment calculations | Amounts, allocations and domain constraints | Global Run or Publication veto |
| Research results and references | Result identities, dependencies and reread references | Recomputing financial authority |
| Answer publication and preparation | Answer revisions and delivery | A universal semantic finance judge |

A deep Numeric module hides reusable exactness behind a narrow interface, improving leverage for callers. Domain rules stay local. An extra wrapper that merely forwards these operations does not add comparable depth.

## 7. Verify the local promise without inflating it

Run the emergency-fund CLI in an isolated checkout of the pinned public source, with a Node.js runtime supporting original numeric context (for example Node 24). No database, model or market data is required:

~~~sh
git checkout c5a59097be895913835f7954e6eadb44c3814f23

printf '%s' '{"liquidCash":1e2,"committedCash":10e-1,"monthlyEssentialSpending":12.00}' |
  node src/finance/emergency-runway-cli.mts --input -

printf '%s' '{"liquidCash":100,"committedCash":0,"monthlyEssentialSpending":1e-400}' |
  node src/finance/emergency-runway-cli.mts --input -
~~~

The first command returns `availableCash=99`, `wholeMonths=8` and `remainingCash=3`. The second rejects the input with exit status 1. Both behaviors are covered by the [public regression tests](https://github.com/hpoenixf/fundlix/blob/c5a59097be895913835f7954e6eadb44c3814f23/test/emergency-runway.test.mjs).

A minimum set of tests covers: the exact/rounded/residual outcome for 137 × 0.015, a negative half-tie, CNY/USD addition rejection, explicit same-fund shares/NAV multiplication, mismatched fund binding rejection, exact comparison of 1.00 and 0.999, tiny nonzero values, and the infeasible strict-weight example.

These fixed inputs and expected outputs demonstrate local arithmetic contracts. They do not establish correct live fund-return formulas, investment advice, executed trades, or repaired historical results.

## Conclusion

Numeric does not make “all numbers in an Agent correct.” Its useful promise is narrower and stronger: **with eligible decimal inputs, explicit unit bindings, and a specified rounding policy, results are reproducible, residuals explainable, and invalid operations rejected locally.** Financial domains retain responsibility for methods, evidence, applicability and authorization.

Further reading: [Financial data, time and reproducibility](/en/articles/031-fintech-data-time-and-reproducible-numbers) · [Why Python results can be misused](/en/articles/financial-agent-python-result-consumption) · [Models understand; code authorizes](/en/articles/011-model-understands-code-authorizes).
