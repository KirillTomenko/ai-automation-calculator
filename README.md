# AI Automation Calculator

[Open the live calculator](https://kirilltomenko.github.io/ai-automation-calculator/)

[Русская версия](README.ru.md)

Estimate the value of staff time released by automating one recurring process. Use the estimate to decide whether a process merits a pilot and which assumptions to verify with its owner. The calculator shows monthly hours before and after automation, gross and net value, simple payback and the first-year net effect after implementation costs.

## Run locally

Open `index.html` in a modern browser with JavaScript and BigInt support. The interface is in Russian. Enter six values and select **Рассчитать эффективность**. Decimal fields accept a point or comma. Editing a field clears the previous estimate. **Сбросить** restores the defaults.

## Worked example

The default example assumes 500 operations per month, 10 minutes of manual work per operation and 2 minutes of human involvement after automation. The hourly rate is ₽600, implementation costs ₽40,000 and recurring costs are ₽2,000 per month.

| Output | Estimate |
|---|---:|
| Monthly labour before → after | 83.3 → 16.7 hours |
| Monthly time saved | 66.7 hours (80%) |
| Monthly gross / net value | ₽40,000 / ₽38,000 |
| Simple payback | 1.05 months |
| Annual hours saved / gross value | 800 hours / ₽480,000 |
| Year-one net after recurring and implementation costs | **₽416,000** |

These figures illustrate a preliminary planning model. They are hypothetical and do not report a client deployment.

![Desktop estimate with default inputs](assets/1440.png)

[View the same estimate on mobile](assets/375.png)

## Calculation and assumptions

Multiply monthly volume by the difference in minutes per operation and divide by 60 to find hours saved. Multiply those hours by the hourly rate for gross value. Subtract monthly operating costs for net value. For positive net value, divide implementation cost by monthly net for payback. First-year net equals 12 times monthly net less implementation cost. Exact decimal comparisons precede display rounding. [Calculation method and precision](docs/method.md)

The estimate assumes stable volumes, rates and costs for twelve months. Released staff capacity translates into cash savings only if spending actually falls. The model excludes taxes, discounting, ramp-up and quality changes.

## Privacy and verification

Calculations run in the browser tab. The HTML uses no network services, analytics, cookies or saved input history. The browser suite passed offline in Chrome, including exact break-even, genuine sub-kopeck effects, validation, reset, keyboard use and six viewport widths. [Test results and reproduction instructions](docs/testing.md)

## Development

0.1 introduced the monthly model. 0.2 added the first-year estimate. 0.3 adopted the “Annual Report” visual design. 0.4 corrected decimal arithmetic and packaged the project for review. ChatGPT and Codex were used during development. [Change history](CHANGELOG.md)

The owner accepted version 0.4 after all five manual scenarios passed without remarks. Version 0.4.1 clarifies sub-kopeck amounts and the precision used for payback.

**Version 0.4.1** is the first public release of the standalone calculator. It includes the offline tool, calculation method, browser tests and four historical versions.

## License and branding

The code is distributed under the [MIT License](LICENSE). The original logo and personal brand are covered separately in [Branding](BRANDING.md).
