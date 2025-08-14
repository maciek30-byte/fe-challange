export interface CsvRecord {
  Name: string;
  Surname: string;
  Age: number;
  City: string;
  Address: string;
}

interface WorkerMessage {
  type: 'PARSE_CSV';
  data: string;
  demoMode?: boolean;
}

const WORKER_MESSAGE_TYPES = {
  PARSING_STARTED: 'PARSING_STARTED',
  PARSING: 'PARSING',
  PARSING_COMPLETED: 'PARSING_COMPLETED',
  PARSING_ERROR: 'PARSING_ERROR'
} as const;

export type WorkerResponse = 
  | { type: 'PARSING_STARTED' }
  | { type: 'PARSING' }
  | { type: 'PARSING_COMPLETED'; data: CsvRecord[] }
  | { type: 'PARSING_ERROR'; error: string };

self.addEventListener('message', (event: MessageEvent<WorkerMessage>) => {
  const { type, data, demoMode } = event.data;

  if (type === 'PARSE_CSV') {
    // Send parsing started
    self.postMessage({ type: WORKER_MESSAGE_TYPES.PARSING_STARTED });
    
    // Send parsing in progress
    self.postMessage({ type: WORKER_MESSAGE_TYPES.PARSING });
    
    const processCsv = () => {
      try {
        const parsedData = parseCSV(data);
        const response: WorkerResponse = {
          type: WORKER_MESSAGE_TYPES.PARSING_COMPLETED,
          data: parsedData
        };
        self.postMessage(response);
      } catch (error) {
        const response: WorkerResponse = {
          type: WORKER_MESSAGE_TYPES.PARSING_ERROR,
          error: error instanceof Error ? error.message : 'Unknown error occurred'
        };
        self.postMessage(response);
      }
    };

    // Add delay only in demo mode
    if (demoMode) {
      // 3-second delay for demo purposes
      setTimeout(processCsv, 3000);
    } else {
      // Process immediately in normal mode
      processCsv();
    }
  }
});

function parseCSV(csvContent: string): CsvRecord[] {
  const lines = csvContent.trim().split('\n');

  if (lines.length < 2) {
    throw new Error('CSV file must contain header and at least one data row');
  }

  const headers = lines[0].split(',').map(header => header.trim());

  // Validate headers
  const expectedHeaders = ['Name', 'Surname', 'Age', 'City', 'Address'];
  const hasValidHeaders = expectedHeaders.every(expected =>
    headers.includes(expected)
  );

  if (!hasValidHeaders) {
    throw new Error(`CSV must contain headers: ${expectedHeaders.join(', ')}`);
  }

  const records: CsvRecord[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(value => value.trim());

    if (values.length !== headers.length) {
      throw new Error(`Row ${i} has incorrect number of columns`);
    }

    const record: Partial<CsvRecord> = {};
    headers.forEach((header, index) => {
      if (header === 'Age') {
        const age = parseInt(values[index]);
        if (isNaN(age)) {
          throw new Error(`Invalid age value in row ${i}: ${values[index]}`);
        }
        record.Age = age;
      } else if (header === 'Name') {
        record.Name = values[index];
      } else if (header === 'Surname') {
        record.Surname = values[index];
      } else if (header === 'City') {
        record.City = values[index];
      } else if (header === 'Address') {
        record.Address = values[index];
      }
    });

    records.push(record as CsvRecord);
  }

  return records;
}
