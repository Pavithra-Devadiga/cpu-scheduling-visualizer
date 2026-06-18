import * as fs from 'fs';
import * as path from 'path';
import { runSimulation } from './src/utils/algorithms';
import { parseInputText, generateOutputText } from './src/utils/parser';

const TESTCASES_DIR = path.join(import.meta.dirname, '../CPU_SchedulingAlgorithms-main/Testcases');

function normalizeText(text: string): string {
  return text
    .replace(/\r\n/g, '\n') // normalize newlines
    .split('\n')
    .map((line) => line.trimEnd()) // trim trailing spaces of each line
    .filter((line, idx, arr) => {
      // Filter out trailing empty lines
      if (line === '') {
        return arr.slice(idx).some((l) => l.trimEnd() !== '');
      }
      return true;
    })
    .join('\n')
    .trim();
}

function runVerification() {
  console.log('Starting verification of CPU Scheduling Algorithms TS port...');
  
  if (!fs.existsSync(TESTCASES_DIR)) {
    console.error(`Error: Testcases directory not found at ${TESTCASES_DIR}`);
    process.exit(1);
  }

  const files = fs.readdirSync(TESTCASES_DIR);
  const inputFiles = files.filter((f) => f.endsWith('-input.txt')).sort();
  
  let passedCount = 0;
  let failedCount = 0;

  for (const inputFile of inputFiles) {
    const testcaseName = inputFile.replace('-input.txt', '');
    const outputFile = inputFile.replace('-input.txt', '-output.txt');
    
    const inputPath = path.join(TESTCASES_DIR, inputFile);
    const outputPath = path.join(TESTCASES_DIR, outputFile);

    if (!fs.existsSync(outputPath)) {
      console.warn(`[WARN] Output file for ${inputFile} not found, skipping.`);
      continue;
    }

    const inputContent = fs.readFileSync(inputPath, 'utf-8');
    const expectedContent = fs.readFileSync(outputPath, 'utf-8');

    try {
      // Parse
      const parsed = parseInputText(inputContent);
      
      // Simulate
      const results = runSimulation(parsed.algorithms, parsed.processes, parsed.lastInstant);
      
      // Format Output
      const generated = generateOutputText(
        results,
        parsed.processes,
        parsed.operation,
        parsed.lastInstant
      );

      // Normalize & Compare
      const normGenerated = normalizeText(generated);
      const normExpected = normalizeText(expectedContent);

      if (normGenerated === normExpected) {
        console.log(`[PASS] ${testcaseName}`);
        passedCount++;
      } else {
        console.error(`\n[FAIL] ${testcaseName} - Output does not match!`);
        console.error('--- EXPECTED ---');
        console.error(normExpected);
        console.error('--- GENERATED ---');
        console.error(normGenerated);
        console.error('-----------------\n');
        failedCount++;
      }
    } catch (err: any) {
      console.error(`[ERROR] Fail to run ${testcaseName}:`, err.message);
      failedCount++;
    }
  }

  console.log('\n======================================');
  console.log(`Verification Summary:`);
  console.log(`  Passed: ${passedCount}`);
  console.log(`  Failed: ${failedCount}`);
  console.log('======================================');

  if (failedCount > 0) {
    process.exit(1);
  } else {
    console.log('All algorithm outputs matched the C++ references successfully!');
    process.exit(0);
  }
}

runVerification();
