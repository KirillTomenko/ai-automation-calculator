# Release verification

The suite drives the actual local HTML in Google Chrome using Playwright 1.63.0. From the repository root, with Node.js, npm and Chrome installed, run:

```sh
npm install --no-save --package-lock=false playwright@1.63.0
node tests/browser.cjs
```

The first command downloads test tooling. The calculator itself needs only the HTML file. Add `--screenshots` to the second command to regenerate both full-page PNGs.

| Browser check | Observed result |
|---|---|
| Archived 0.3, decimal break-even | Reproduced finite payback |
| 0.4, same inputs | Exact zero, no payback, first-year net −₽40,000 |
| Operating costs ±10⁻¹⁸ around break-even | Correct opposite signs and payback decisions |
| Decimal annual cancellation | First-year net exactly zero |
| Default inputs / slower automation | First-year net ₽416,000 / −₽184,000 |
| 600 operations, 12 → 2 minutes | All monthly and annual outputs matched, including ₽656,000 first-year net |
| Minimum volume, zero costs, immediate payback, maximum gross | Passed |
| Invalid syntax, fractions in count, range violations | Input marked invalid and focused, results hidden |
| Edit / reset / keyboard | Stale results cleared, defaults restored, controls reachable with Tab, submit works with Enter |
| 320, 375, 400, 768, 1024 and 1440 CSS pixels | No horizontal page overflow or split monetary values with maximum positive gross |
| Offline context | Calculated from a file URL, zero HTTP(S) requests and zero page errors |

## Archived checkpoints

SHA-256 of the unmodified originals and their copies in `versions/`:

```text
55ab43fd08d1d02375c514ad96955bb53125c8d55994e583e89333cbc1209cb5  calculator_0.1.html
e47454bcd0b6dd8e3a4d4ef9f575a9f0dbe4ce7eb08c22a7d5207f931963421d  calculator_0.2_final.html
166eba825220f9aed7f64c5c4e7a8e26107bea3c036c62425d256033d510bcaf  calculator_0.3.html
bdbee70573875e5a830cf003fc13274c509fef47e0bf4491af9a7e1eb5c65700  calculator_0.4.html
```

The suite covers desktop Chrome and responsive viewports. Physical mobile devices and other browser engines remain outside this test run.

## User acceptance of version 0.4

The project owner reported that all five manual scenarios passed with no remarks.

| Manual scenario | Owner's result |
|---|---|
| Standard calculation | Passed |
| Decimal break-even regression | Passed |
| Negative economic effect | Passed |
| Reset and validation | Passed |
| Visual consistency with the version 0.3 brand design | Passed |

## Follow-up on small displayed values

In version 0.4, a separate offline Chrome check at a 320 CSS-pixel viewport read the rendered monthly net and payback text after submission. Use 60 operations, 0.8 and 0.1 minutes before and after, and ₽10/hour. Gross value is exactly ₽7/month. The table shows seven observed cases. Amounts in the first two columns are exact inputs.

| Investment (₽) | Monthly cost (₽) | Displayed net (₽/month) | Displayed payback |
|---:|---:|---|---|
| 40000 | 6.999999999999999999 | <0,01 | 40 000 000 000 000 000 000 000 months |
| 40000 | 7 | 0 | No payback |
| 40000 | 7.000000000000000001 | (−0,01; 0) | No payback |
| 40000 | 6.995 | 0,01 | 8 000 000 months |
| 40000 | 7.005 | -0,01 | No payback |
| 0 | 6.999999999999999999 | <0,01 | Immediate |
| 0.000000000000000001 | 6.999999999999999999 | <0,01 | 1 month |

All seven payback decisions matched the exact inputs. Two presentation details can complicate interpretation. The positive bound “<0,01” leaves its lower bound implicit. At the half-kopeck boundary, a true ₽0.005/month displays as ₽0.01/month. Dividing ₽40,000 by the displayed value would suggest 4,000,000 months, while the calculator correctly shows 8,000,000 months.

## Version 0.4.1 release verification

The last row above now covers equal investment and monthly net (both 10⁻¹⁸ rubles). The earlier protocol used a smaller investment of 10⁻²¹ rubles. Offline Chrome displayed exactly “1 мес.” for the equal-value case in both the archived 0.4 and the release candidate.

Using the same ₽7 gross monthly effect, the browser suite checked visible text and sign styling for zero and both signs of ₽0.005, ₽0.009, ₽0.01 and ₽10⁻¹⁸. Zero appeared numerically in neutral styling. Every nonzero sub-kopeck result displayed an explicit open interval. Values at exactly one kopeck remained numeric. Payback eligibility matched the exact sign throughout.

The suite also checked sub-kopeck gross, operating costs, investment and annual net, the precision note and interval containment at 320 CSS pixels. Previous calculation, validation, keyboard, reset, stale-result, six-width layout and offline checks passed. No external HTTP(S) requests or page errors were observed. Both screenshots were regenerated from the candidate.
