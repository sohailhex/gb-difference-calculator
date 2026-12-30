# When Will My Drive Be Full?

Track how much space is used on your drives and see when they will run out.
Upgraded from GB Difference Calculator.

![Screenshot with sample data](image.png)

## Features
- Save dated readings for several drives.
- Predicts the date the drive will be full, from the last 180 days of growth.
- Says how many GB to free so the drive lasts the months you choose.
- History chart and table, CSV backup and restore.
- Works offline. No account, no server: data stays in your browser.

## Use
Keep `index.html` and `forecast.js` in the same folder and open `index.html`.
Add a reading about once a week. Download a CSV backup now and then, because
clearing browser data removes your readings.

## How the estimate works
Growth per day is the total change divided by the days it took. A drop larger than
5% of the drive size is treated as a one-off clean-up and left out. The result is
an estimate: large downloads or installs will change it.

## Test
`node --test`

## License
MIT

## Contribute
Ideas and fixes are welcome: see [CONTRIBUTING.md](CONTRIBUTING.md).
