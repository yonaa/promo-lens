# Promo Lens

Introduction: https://yonaa.github.io/promo-lens/

Demo: https://yonaa.github.io/promo-lens/demo/

Clickable demo of a retail promotion analysis: did the promo work, where did the money go, and what to change next time. The retailer, products and sales are fictional.

- **Analysis:** everything about one promo on one screen. Category, channel or store area; a product search; sales volume, value, stock and availability per day on one time axis; a map of store areas; the money; the budget. Click a category, product, channel, area or a square in the table and the rest follows.
- **Story:** the same promo told in words, six changes against normal, the best and weakest product, and a daily chart with the key days marked.
- **Planning:** try a smaller discount, fewer categories or enough stock. Shows the expected result, how many units to order, a calendar and notes from last time.
- **Stock:** units sold per product as boxes, what ran out, and stock on hand per week or month.
- **All promos:** the four promos side by side, with a sortable table.
- **Dates:** the four date fields change the days used for normal sales and the promo days that count.
- **Spacing:** Comfort or Compact. Compact is only used with a mouse on a wide screen; touch and phones stay on Comfort.

## How it is worked out
- Normal sales: average of the same weekday over the last 28 days without a promo.
- Net result: extra profit, minus the discount on every unit, the slower two weeks after, the change in products not in the promo, and the promo cost.
- Days inside another promo are left out of the two weeks after.
- Part of a promo: carries its share, by days, of the two weeks after and of the promo cost.
- Stock and store areas are invented to fit the sales: areas always add up to their channel.
- What-if: a straight-line estimate, only up to the discount that was tested.

## Build and test
`./build.sh` joins `src/` into one `demo/index.html`. `JSDOM_PATH=<folder of jsdom> node smoke.js` runs the checks.

Map outline: Natural Earth, public domain. Font: Libre Franklin, SIL Open Font License.

Discount slider: idea from React Bits (https://reactbits.dev), WakeSlider by David Haz, MIT + Commons Clause, rewritten in plain JavaScript.
