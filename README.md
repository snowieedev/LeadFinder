# LeadFinder CLI

LeadFinder is a modular, production-ready TypeScript + Node.js command-line application that scrapes business listings and leads from Google Maps using Playwright. It interactively collects inputs (Niche, City, Country, Maximum Businesses, and Output File), runs the scraper, and streams the deduplicated leads directly into a cleanly formatted CSV file.

## Features

- **Interactive Prompts**: Beautiful CLI interface built with `@clack/prompts`.
- **Headless Scraping**: Automates browser navigation via Playwright.
- **Robust Detail Extraction**: Extracts business name, Maps URL, rating, reviews count, address, website, phone, category, and GPS coordinates (Latitude/Longitude).
- **Graceful Progress UI**: Live-updating progress bar using `cli-progress` with automatic text truncation to prevent terminal line wrapping.
- **Deduplication & Fault Tolerance**: Skips duplicate links, retries failed actions, and bypasses single-page lookup errors without crashing.
- **Extensible Architecture**: Uses a generic `LeadProvider` interface so that other scraper backends (like Yelp or local APIs) can be plugged in later.

## Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended; fully compatible with Node v24+)
- npm (comes with Node.js)

## Installation

1. Clone this repository (or download the source).
2. Install dependencies:
   ```bash
   npm install
   ```
3. Install browser binaries required by Playwright:
   ```bash
   npx playwright install chromium
   ```

## Usage

Start the interactive CLI:
```bash
npm start
```

### Interactive Prompts:
1. **Business Niche**: Enter the niche you want to search (e.g. `Dentists`, `Roofing`, `Restaurants`).
2. **City**: Enter the target city (e.g. `Sydney`, `Austin`).
3. **Country**: Enter the target country (e.g. `Australia`, `United States`).
4. **Maximum Businesses**: Enter the maximum number of leads to collect (e.g. `20`).
5. **Output File**: Enter the name of the CSV file to generate (must end in `.csv`, e.g. `sydney-dentists.csv`).

## Output Format

The generated CSV contains the following fields:
- `Business Name`
- `Maps URL`
- `Website`
- `Phone`
- `Address`
- `Rating`
- `Reviews`
- `Category`
- `Latitude`
- `Longitude`

## Architecture

- **`src/types/index.ts`**: Core TypeScript data models.
- **`src/providers/provider.interface.ts`**: Contract for implementing additional lead sources.
- **`src/providers/google-places/scraper.ts`**: Scraper implementation using Playwright.
- **`src/utils/csv.ts`**: Handles writing data incrementally to the CSV.
- **`src/core/runner.ts`**: Coordinates the provider generator, handles the progress bar, and updates data stream.
- **`src/cli/index.ts`**: Setup for interactive prompts.
- **`src/index.ts`**: Main orchestrator / entrypoint.

## Configuration & Tuning

To run the browser in headed mode (so you can watch it scrape visually), edit [scraper.ts](src/providers/google-places/scraper.ts) and modify `chromium.launch`:

```typescript
const browser = await chromium.launch({ headless: false });
```

## License

MIT
