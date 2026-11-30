# Calculation method

Let N be operations/month, M and A the minutes of human work per operation before and after automation, R the hourly rate, I the one-time investment and C recurring monthly costs. Money is in rubles.

| Quantity | Formula |
|---|---|
| Hours before / after | N × M / 60 and N × A / 60 |
| Hours saved H | N × (M − A) / 60 |
| Labour reduction | 100 × H / hours before |
| Gross G and net E per month | G = H × R, E = G − C |
| Simple payback | I / E months if E > 0. Immediate if E > 0 and I = 0. No payback if E ≤ 0. |
| Annual hours, gross, recurring costs | 12H, 12G, 12C |
| First-year net | 12E − I |

## Decimal precision

Version 0.3 evaluated 60 × (0.8 − 0.1) / 60 × 10 − 7 as approximately 8.88 × 10⁻¹⁶. Dividing a ₽40,000 investment by that residual produced a spurious payback period.

Version 0.4 reads decimal strings, normalizes the decimal separator and scales them to integers with a shared power-of-ten denominator. It uses native BigInt products and differences, carrying the factor of 60 until division is needed for display. Validation uses the same exact decimal comparison for bounds and whole operation counts. No epsilon or currency rounding is applied to payback eligibility or the annual total.

Hours and percentages use at most one fractional digit. Rubles and months use at most two. Halfway values round away from zero. For money, 0.4.1 first compares the exact magnitude with ₽0.01. Every nonzero amount below that threshold is shown as an open interval with both bounds and the metric name. Exactly one kopeck is shown numerically. For non-monetary results, a genuine nonzero value too small to round to a displayed digit is shown as a bound (positive) or an open interval below zero (negative). Exact zero stays neutral. Payback beyond the legacy numeric display range shows a range message. Bar widths are approximate and used only for illustration.

For the regression inputs, H = 0.7, G = 7, E = 0 and first-year net = −40,000. Changing C to 6.999999999999999999 or 7.000000000000000001 produces an exact monthly effect of +10⁻¹⁸ or −10⁻¹⁸ rubles respectively.