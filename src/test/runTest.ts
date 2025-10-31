import * as path from 'path';
import { promises as fs } from 'fs';
import * as os from 'os';
import { runTests } from '@vscode/test-electron';

async function main() {
	try {
		const repoRoot = path.resolve(__dirname, '../../');
		const alias = await createAliasWithoutSpaces(repoRoot);
		try {
			const extensionDevelopmentPath = alias.path;
			const extensionTestsPath = path.join(alias.path, 'out', 'test', 'suite', 'index.js');
			const portableDataPath = await preparePortableDataDir();
			process.env.VSCODE_PORTABLE = portableDataPath;
			process.env.VSCODE_HANDLES_PORTABLE = '1';
			process.env.VSCODE_LOGS = path.join(portableDataPath, 'logs');

			const cachePath = path.join(os.tmpdir(), 'vscode-standup-cache');
			await fs.mkdir(cachePath, { recursive: true });

			try {
				await runTests({
					extensionDevelopmentPath,
					extensionTestsPath,
					cachePath,
					timeout: 60000,
				});
			} finally {
				await fs.rm(portableDataPath, { recursive: true, force: true });
			}
		} finally {
			await alias.cleanup();
		}
	} catch (error) {
		console.error('Failed to run tests', error);
		process.exit(1);
	}
}

void main();

async function preparePortableDataDir(): Promise<string> {
	const base = await fs.mkdtemp(path.join(os.tmpdir(), 'vscode-standup-tests-'));
	await fs.mkdir(path.join(base, 'logs'), { recursive: true });
	return base;
}

async function createAliasWithoutSpaces(target: string): Promise<{ path: string; cleanup: () => Promise<void> }> {
	const base = await fs.mkdtemp(path.join(os.tmpdir(), 'standup-extension-'));
	const aliasPath = path.join(base, 'extension');
	try {
		await fs.symlink(target, aliasPath, 'junction');
	} catch (error) {
		// Fallback to copying when junctions are not permitted.
		await fs.cp(target, aliasPath, { recursive: true });
	}
	return {
		path: aliasPath,
		cleanup: () => fs.rm(base, { recursive: true, force: true }),
	};
}
