import * as path from 'path';
import Mocha from 'mocha';
import { promises as fs } from 'fs';

export async function run(): Promise<void> {
	const mocha = new Mocha({
		ui: 'tdd',
		color: true,
	});

	const testsRoot = __dirname;
	const files = await collectTestFiles(testsRoot);
	files.forEach((file) => mocha.addFile(file));

	return new Promise((resolve, reject) => {
		try {
			mocha.run((failures) => {
				if (failures > 0) {
					reject(new Error(`${failures} tests failed.`));
				} else {
					resolve();
				}
			});
		} catch (error) {
			reject(error);
		}
	});
}

async function collectTestFiles(root: string): Promise<string[]> {
	const entries = await fs.readdir(root, { withFileTypes: true });
	const results: string[] = [];
	for (const entry of entries) {
		const entryPath = path.resolve(root, entry.name);
		if (entry.isDirectory()) {
			results.push(...(await collectTestFiles(entryPath)));
			continue;
		}
		if (entry.isFile() && entry.name.endsWith('.test.js')) {
			results.push(entryPath);
		}
	}
	return results;
}
