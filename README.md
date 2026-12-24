# Smallshop Sales Analytics

A lightweight sales analytics dashboard concept for independent Shopify merchants. It includes a responsive overview of sales, orders, average order value, items sold, daily sales trends, top products, and recent orders.

## Preview

Open `index.html` in a browser. No build step or package installation is needed. Use the reporting-period selector to switch between 7, 30, and 90 days; **Export report** downloads a CSV for the selected period.

## Data and Shopify connection

This is an interactive **prototype with generated sample data**. It does not connect to a Shopify store, and the sample metrics and orders are not real. The dashboard is intended to demonstrate the experience before adding a Shopify app backend and authenticated Admin API integration.

A production integration will need a Shopify app configuration, OAuth/session handling, the least-privilege read scopes required for orders and products, and server-side API requests. Never put Shopify access tokens or client secrets in browser code or commit them to this repository.

## Contributing

This project is released under the [MIT License](LICENSE). See [CONTRIBUTING.md](CONTRIBUTING.md) for how to propose changes. Please report issues using sample data only; never share real store or customer information.

## Files

- `index.html` — dashboard structure
- `styles.css` — responsive layout and visual styling
- `app.js` — sample metrics, chart rendering, period selector, and CSV export
