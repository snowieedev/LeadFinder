import { createObjectCsvWriter } from 'csv-writer';
import { Business } from '../types';
import fs from 'fs';

export class CsvExport {
  private csvWriter: ReturnType<typeof createObjectCsvWriter>;
  private filePath: string;

  constructor(filePath: string) {
    this.filePath = filePath;
    this.csvWriter = createObjectCsvWriter({
      path: this.filePath,
      header: [
        { id: 'name', title: 'Business Name' },
        { id: 'mapsUrl', title: 'Maps URL' },
        { id: 'website', title: 'Website' },
        { id: 'phone', title: 'Phone' },
        { id: 'address', title: 'Address' },
        { id: 'rating', title: 'Rating' },
        { id: 'reviews', title: 'Reviews' },
        { id: 'category', title: 'Category' },
        { id: 'latitude', title: 'Latitude' },
        { id: 'longitude', title: 'Longitude' }
      ],
      append: fs.existsSync(this.filePath)
    });
  }

  public async writeRecords(records: Business[]): Promise<void> {
    if (records.length === 0) return;
    await this.csvWriter.writeRecords(records);
  }
}
