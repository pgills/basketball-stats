# Hoop Count

A mobile-first, single-player basketball stat tracker. It keeps game-wide totals for points, rebounds, assists, blocks, and steals, with separate 3-point, 2-point, and free-throw scoring counts.

## Use

Open `site/index.html` in a browser or serve the `site` directory with any static web server. The app fits a phone screen without scrolling, lets you select the current quarter, and saves the player name and game automatically in that browser.

- Tap a stat button to add one.
- Record a made free throw with the **Free Throw** button; each adds one point.
- Press and hold a stat button to remove one; supported devices also provide haptic feedback.
- Earn a **Double Double** tag by reaching 10 or more in any two of points, rebounds, assists, blocks, or steals.
- Use **Share box score** to open the device share sheet or copy a text summary for a message.
- Use **New game** to clear the current player and stats after confirming.

The app does not require a backend. Game data stays in browser storage on the device.

## GitHub Pages

Pushes to `main` publish the static app from the `site` directory using GitHub Actions. In the repository's **Settings → Pages**, set the build and deployment source to **GitHub Actions**. You can also start a deployment manually from the **Actions** tab.
