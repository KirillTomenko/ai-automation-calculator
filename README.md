# AI Automation Calculator

[Open the currently published calculator](https://kirilltomenko.github.io/ai-automation-calculator/)

[Русская версия](README.ru.md)

Estimate the value of staff time released by automating one recurring process. Use the estimate to decide whether a process merits a pilot and which assumptions to verify with its owner. The calculator shows monthly hours before and after automation, gross and net value, simple payback and the first-year net effect after implementation costs.

## Run v0.5.0 locally

Open [index.html](index.html) in a modern browser with JavaScript and BigInt support. The interface is in Russian. Enter seven values and select **Рассчитать эффективность**. Decimal fields accept a point or comma. Editing a field clears the previous estimate. **Сбросить** restores the defaults.

## Reading the results

Enter the monthly spending you can eliminate, such as a retired subscription, in **Экономия на существующих расходах** (₽0 to ₽100,000,000 per month). Enter the new operating costs separately. Count each item once. If you have valued staff hours at an hourly rate, exclude the same labour cost from avoided spending.

Freed hours can support other work even when payroll stays flat. Monthly cash impact equals avoided spending less new operating costs. Adding the value of released time gives the combined net benefit. With zero avoided spending, the original metrics match v0.4.1. Exact BigInt arithmetic determines signs and break-even before display rounding.

The first-year estimate assumes twelve full months at constant volume, effort, rates and costs. It excludes ramp-up, taxes, discounting and quality changes.

## Demonstration

This hypothetical example does not report a client deployment. Each of 600 monthly operations takes 12 minutes before automation and 2 minutes after. Staff time costs ₽600 per hour. Implementation costs ₽60,000. The new system costs ₽25,000 per month and replaces a service costing ₽30,000 per month.

| Measure | Calculation | Result |
|---|---|---:|
| Time saved | 600 × (12 − 2) / 60 | 100 hours/month |
| Value of released time | 100 × 600 | ₽60,000/month |
| Combined gross benefit | 60,000 + 30,000 | ₽90,000/month |
| Cash impact excluding time | 30,000 − 25,000 | ₽5,000/month |
| Combined net benefit | 90,000 − 25,000 | ₽65,000/month |
| First-year combined net benefit | 12 × 65,000 − 60,000 | ₽720,000 |
| Economic payback | 60,000 / 65,000 | 0.92 months |

The displayed payback includes the value of time. For comparison, cash alone recovers the investment in **12 months** (60,000 / 5,000).

![Desktop estimate with demonstration inputs](assets/1440.png)

[View the same estimate on mobile](assets/375.png)

[Calculation method and precision](docs/method.md)

## Privacy and verification

Calculations run in the browser tab. The HTML uses no network services, analytics, cookies or saved input history. The browser suite passed offline in Chrome, including exact break-even, genuine sub-kopeck effects, validation, reset, keyboard use and six viewport widths. [Test results and reproduction instructions](docs/testing.md)

ChatGPT and Codex were used during development. [Change history](CHANGELOG.md)

## License and branding

The code is distributed under the [MIT License](LICENSE). The original logo and personal brand are covered separately in [Branding](BRANDING.md).
