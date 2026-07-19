import { SingleBar } from 'cli-progress';
import { LeadProvider } from '../providers/provider.interface';
import { CsvExport } from '../utils/csv';
import { CliAnswers } from '../cli';

export class Runner {
  constructor(private provider: LeadProvider, private csvExport: CsvExport) {}

  public async run(answers: CliAnswers) {
    console.log('\nSearching...\n');

    const bar = new SingleBar({
      format: ' {bar} | Found {value}/{total} | Current: {currentName}',
      barCompleteChar: '█',
      barIncompleteChar: '░',
      hideCursor: true,
      clearOnComplete: false
    });

    bar.start(answers.maxResults, 0, { currentName: 'Initializing...' });

    let count = 0;
    
    try {
      const generator = this.provider.search({
        niche: answers.niche,
        city: answers.city,
        country: answers.country,
        maxResults: answers.maxResults
      });

      for await (const business of generator) {
        if (business.name !== 'Failed to extract' && business.name !== 'Unknown') {
            await this.csvExport.writeRecords([business]);
        }
        
        count++;
        let displayName = business.name || '';
        if (displayName.length > 25) {
            displayName = displayName.substring(0, 22) + '...';
        }
        bar.update(count, { currentName: displayName });

        if (count >= answers.maxResults) {
          break;
        }
      }
    } catch (e) {
      // The CLI is requested to never crash, so we just log and exit gracefully
      console.error('\nAn error occurred during execution. Saving progress and exiting.');
    } finally {
      bar.stop();
      console.log(`\n\nFinished. Saved ${count} leads to ${answers.outputFile}`);
    }
  }
}
