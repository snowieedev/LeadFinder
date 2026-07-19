import * as p from '@clack/prompts';

export interface CliAnswers {
  niche: string;
  city: string;
  country: string;
  maxResults: number;
  outputFile: string;
}

export async function runCli(): Promise<CliAnswers> {
  p.intro('LeadFinder CLI');

  const project = await p.group(
    {
      niche: () =>
        p.text({
          message: 'Business Niche:',
          placeholder: 'e.g. Roofing',
          validate: (value) => {
            if (!value) return 'Please enter a business niche.';
          },
        }),
      city: () =>
        p.text({
          message: 'City:',
          placeholder: 'e.g. Austin',
          validate: (value) => {
            if (!value) return 'Please enter a city.';
          },
        }),
      country: () =>
        p.text({
          message: 'Country:',
          placeholder: 'e.g. United States',
          validate: (value) => {
            if (!value) return 'Please enter a country.';
          },
        }),
      maxResults: () =>
        p.text({
          message: 'Maximum Businesses:',
          placeholder: 'e.g. 20',
          validate: (value) => {
            if (!value) return 'Please enter a maximum number.';
            if (isNaN(Number(value)) || Number(value) <= 0) return 'Please enter a valid positive number.';
          },
        }),
      outputFile: () =>
        p.text({
          message: 'Output File:',
          placeholder: 'e.g. austin-roofing.csv',
          validate: (value) => {
            if (!value) return 'Please enter an output file name.';
            if (!value.endsWith('.csv')) return 'File must end with .csv';
          },
        }),
    },
    {
      onCancel: () => {
        p.cancel('Operation cancelled.');
        process.exit(0);
      },
    }
  );

  return {
    niche: project.niche,
    city: project.city,
    country: project.country,
    maxResults: parseInt(project.maxResults, 10),
    outputFile: project.outputFile
  };
}
