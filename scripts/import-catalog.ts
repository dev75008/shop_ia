import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { buildCatalogFromCsv } from '../src/lib/catalogImport.ts';

interface CliOptions {
  input: string;
  output: string;
  help: boolean;
}

function parseArgs(argv: readonly string[]): CliOptions {
  const options: CliOptions = {
    input: 'data/demo-catalog.csv',
    output: 'src/data/catalog.json',
    help: false,
  };
  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    if (argument === '--help' || argument === '-h') {
      options.help = true;
    } else if (argument === '--input' || argument === '--output') {
      const value = argv[index + 1];
      if (!value || value.startsWith('--')) {
        throw new Error(`Argument manquant après ${argument}.`);
      }
      options[argument === '--input' ? 'input' : 'output'] = value;
      index += 1;
    } else {
      throw new Error(`Argument inconnu : ${argument}`);
    }
  }
  return options;
}

function printHelp(): void {
  process.stdout.write(
    [
      'Usage : npm run import:catalog -- [--input <fichier.csv>] [--output <catalogue.json>]',
      '',
      'Importe un catalogue CSV autorisé et original.',
      'Refuse les prix à 10 € ou plus, les doublons, les catégories inconnues et le HTML.',
      'Ne contacte aucun site marchand et ne scrape aucune page.',
      '',
      'Colonnes : id,name,category,price,short,description,details,badge,art,palette,stock,featured',
      '',
    ].join('\n'),
  );
}

function main(): number {
  try {
    const options = parseArgs(process.argv.slice(2));
    if (options.help) {
      printHelp();
      return 0;
    }
    const inputPath = resolve(process.cwd(), options.input);
    const outputPath = resolve(process.cwd(), options.output);
    const csvText = readFileSync(inputPath, 'utf8');
    const snapshot = buildCatalogFromCsv(csvText);
    mkdirSync(dirname(outputPath), { recursive: true });
    writeFileSync(outputPath, `${JSON.stringify(snapshot, null, 2)}\n`, 'utf8');
    process.stdout.write(
      `${snapshot.products.length} produits importés depuis ${options.input} vers ${options.output}.\n`,
    );
    return 0;
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`Import impossible : ${message}\n`);
    return 1;
  }
}

process.exitCode = main();
