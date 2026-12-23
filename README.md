# Promo Lens

**Live:** https://yonaa.github.io/promo-lens/

Clickable demo of a retail promotion analysis: did the promo work, where did the money go, and what to change next time. The retailer, products and sales are fictional.

- **Result:** units and sales value against normal sales, a money breakdown, and the same view per category, product and channel.
- **Next time:** try a smaller discount, fewer categories or enough stock.
- **Spacing:** Comfort or Compact. Compact is only used with a mouse on a wide screen; touch and phones stay on Comfort.

## How it is worked out
- Normal sales: average of the same weekday over the last 28 days without a promo.
- Net result: extra profit, minus the discount on every unit, the slower two weeks after, the change in products not in the promo, and the promo cost.
- Days inside another promo are left out of the two weeks after.
- What-if: a straight-line estimate, only up to the discount that was tested.

## Build and test
`./build.sh` joins `src/` into one `index.html`. `JSDOM_PATH=<folder of jsdom> node smoke.js` runs the checks.

Font: Libre Franklin, SIL Open Font License.
