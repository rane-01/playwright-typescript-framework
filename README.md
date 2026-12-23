# Playwright TypeScript Framework

![Playwright Tests](https://github.com/rane-01/playwright-typescript-framework/actions/workflows/playwright.yml/badge.svg)

An end-to-end test automation framework built with **Playwright and TypeScript**, covering both **UI testing** of the [Swag Labs](https://www.saucedemo.com) e-commerce demo site and **API testing** of the public [Restful-Booker](https://restful-booker.herokuapp.com/apidoc/index.html) hotel booking API.

## Tech stack

| Area | Tool |
|---|---|
| Language | TypeScript |
| Framework | Playwright Test |
| Browsers | Chromium, Firefox, WebKit (Safari engine) |
| API testing | Playwright `request` context |
| Design pattern | Page Object Model + custom fixtures |
| Reports | Playwright HTML report, JUnit XML, screenshots, videos and traces on failure |
| CI | GitHub Actions (push, PR, nightly schedule, manual run) |

## What is tested

**UI — Swag Labs (runs on 3 browsers)**

| Area | Tests |
|---|---|
| Login | valid login; locked-out user, wrong password, empty username, empty password (data-driven); logout; protected page redirect when signed out |
| Inventory | 6 products listed; cart badge add/remove; sort by name A-Z / Z-A; sort by price low-high / high-low; every product card has name, price format and image |
| Checkout | full end-to-end order with subtotal + tax = total verification; validation for each missing field (data-driven) |

**API — Restful-Booker**

| Area | Tests |
|---|---|
| CRUD flow | health check → create auth token → create booking → get by id → search by name → full update (PUT) → partial update (PATCH) → delete → confirm 404 |
| Negative | update without token returns 403; unknown id returns 404; wrong credentials return no token |

**60 tests** in total (16 UI tests × 3 browsers + 11 API tests + 1 login setup).

## Framework design

```
├── .github/workflows/playwright.yml   # CI pipeline
├── fixtures/test.ts                   # custom fixtures that inject page objects into tests
├── pages/                             # Page Object Model
│   ├── LoginPage.ts
│   ├── InventoryPage.ts
│   ├── CartPage.ts
│   └── CheckoutPage.ts
├── test-data/
│   ├── users.ts                       # users, products, checkout customer
│   └── booking.ts                     # typed booking builder with unique names
├── tests/
│   ├── auth.setup.ts                  # logs in once, saves the session for all UI tests
│   ├── ui/                            # login, inventory, checkout specs
│   └── api/                           # booking API specs
├── utils/paths.ts
└── playwright.config.ts               # projects, browsers, base URLs, retries, reporters
```

Key design choices:

- **Page Object Model + fixtures** — tests ask for `loginPage`, `inventoryPage` etc. by name and never touch raw selectors.
- **Login once, reuse session** — a `setup` project signs in a single time and saves the browser storage state, so UI tests skip the login screen and run faster. Login tests opt out and start signed out.
- **User-facing locators** — `getByTestId` (`data-test` attributes) and `getByRole`, which are the stable, recommended Playwright locators.
- **Web-first assertions** — `expect(locator).toHaveText()` etc. auto-wait, so there are no hard sleeps.
- **Data-driven tests** — negative cases are generated from data arrays instead of copy-pasted tests.
- **`test.step`** — the end-to-end test is split into named steps that show up clearly in the HTML report.
- **Parallel and cross-browser** — fully parallel by default, the same suite runs on Chromium, Firefox and WebKit.
- **CI-aware config** — retries, worker count and `forbidOnly` change automatically when `CI` is set; traces are kept on the first retry for debugging flaky tests.

## How to run

Prerequisites: Node.js 18+.

```bash
npm install
npx playwright install        # downloads the browsers

npm test                      # everything: UI on 3 browsers + API
npm run test:ui               # UI only
npm run test:api              # API only
npm run test:smoke            # tests tagged @smoke
npm run test:headed           # watch the browser (Chromium)
npm run test:debug            # step through with the Playwright Inspector

npx playwright test --project=chromium tests/ui/checkout.spec.ts   # one file, one browser
```

Base URLs can be overridden with the `UI_BASE_URL` and `API_BASE_URL` environment variables.

## Reports

```bash
npm run report
```

Opens the HTML report with each test's steps, plus screenshots, video and trace for any failure. In GitHub Actions the report is uploaded as the **playwright-report** artifact on every run.

## Author

**Rahul Negi** — QA Engineer (Manual + Automation)
