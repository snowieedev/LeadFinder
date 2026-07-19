import { config } from 'dotenv';
import { runCli } from './cli';
import { GooglePlacesScraper } from './providers/google-places/scraper';
import { CsvExport } from './utils/csv';
import { Runner } from './core/runner';

// Load environment variables if any
config();

async function main() {
  const answers = await runCli();
  if (!answers) return;

  const provider = new GooglePlacesScraper();
  const csvExport = new CsvExport(answers.outputFile);
  const runner = new Runner(provider, csvExport);

  await runner.run(answers);
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
