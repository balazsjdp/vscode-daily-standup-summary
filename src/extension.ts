import * as vscode from 'vscode';
import { ProviderRegistry } from './providers/registry';
import { registerMockProvider } from './providers/mockProvider';
import { StandupController } from './standup/controller';
import { StandupPanel } from './webview/standupPanel';

export function activate(context: vscode.ExtensionContext) {
	const providerRegistry = new ProviderRegistry();
	registerMockProvider(providerRegistry);
	const controller = new StandupController(providerRegistry);

	const disposable = vscode.commands.registerCommand('daily-standup-assistant.prepareStandup', async () => {
		try {
			const preparation = await controller.prepare({
				now: new Date(),
				providerIds: [],
				workspaceFolders: vscode.workspace.workspaceFolders?.map((folder) => folder.uri.fsPath) ?? [],
			});
			StandupPanel.render(context.extensionUri, preparation);
		} catch (error) {
			const message = error instanceof Error ? error.message : String(error);
			vscode.window.showErrorMessage(`Failed to prepare standup summary: ${message}`);
		}
	});

	context.subscriptions.push(disposable);
}

export function deactivate() {}
