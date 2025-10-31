import * as vscode from 'vscode';
import type { StandupPreparationResult } from '../providers/provider';

export class StandupPanel {
	private static currentPanel: StandupPanel | undefined;
	private readonly panel: vscode.WebviewPanel;

	private constructor(panel: vscode.WebviewPanel, data: StandupPreparationResult) {
		this.panel = panel;
		this.panel.webview.html = this.getHtmlForWebview(panel.webview, data);
		this.panel.webview.onDidReceiveMessage(async (message) => {
			if (message?.type === 'copy' && typeof message.summary === 'string') {
				await vscode.env.clipboard.writeText(message.summary);
				vscode.window.showInformationMessage('Standup summary copied to clipboard.');
			}
		});
	}

	static render(extensionUri: vscode.Uri, data: StandupPreparationResult) {
		const column = vscode.window.activeTextEditor?.viewColumn;
		if (StandupPanel.currentPanel) {
			StandupPanel.currentPanel.update(data);
			StandupPanel.currentPanel.panel.reveal(column);
			return;
		}

		const panel = vscode.window.createWebviewPanel(
			'dailyStandupAssistant',
			'Daily Standup Draft',
			column ?? vscode.ViewColumn.One,
			{
				enableScripts: true,
				retainContextWhenHidden: true,
				localResourceRoots: [extensionUri],
			}
		);
		StandupPanel.currentPanel = new StandupPanel(panel, data);
		panel.onDidDispose(() => {
			StandupPanel.currentPanel = undefined;
		});
	}

	private update(data: StandupPreparationResult) {
		this.panel.webview.html = this.getHtmlForWebview(this.panel.webview, data);
	}

	private getHtmlForWebview(webview: vscode.Webview, data: StandupPreparationResult) {
		const nonce = this.getNonce();
		const serialized = JSON.stringify(data).replace(/</g, '\\u003c');
		return `<!DOCTYPE html>
		<html lang="en">
		<head>
			<meta charset="UTF-8" />
			<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-${nonce}';" />
			<meta name="viewport" content="width=device-width, initial-scale=1.0" />
			<title>Daily Standup Draft</title>
			<style>
				body { font-family: var(--vscode-font-family); color: var(--vscode-foreground); background: var(--vscode-editor-background); margin: 0; }
				header { padding: 1rem 1.5rem; border-bottom: 1px solid var(--vscode-editorGroup-border); }
				h1 { font-size: 1.4rem; margin: 0 0 0.25rem 0; }
				main { display: flex; flex-direction: column; gap: 1rem; padding: 1.5rem; }
				section { background: var(--vscode-editorWidget-background); border: 1px solid var(--vscode-editorWidget-border); border-radius: 6px; padding: 1rem; }
				section h2 { margin-top: 0; font-size: 1.1rem; }
				.ticket { display: flex; gap: 0.75rem; align-items: flex-start; padding: 0.5rem 0; border-bottom: 1px solid var(--vscode-editorGroup-border); }
				.ticket:last-child { border-bottom: none; }
				.ticket input { margin-top: 0.2rem; }
				.ticket strong { display: block; }
				.footer { padding: 0 1.5rem 1.5rem; display: flex; gap: 0.75rem; }
				button { padding: 0.4rem 0.9rem; font-size: 0.9rem; border: 1px solid var(--vscode-button-border); border-radius: 4px; background: var(--vscode-button-background); color: var(--vscode-button-foreground); cursor: pointer; }
				button.secondary { background: transparent; color: inherit; }
			</style>
		</head>
		<body>
			<header>
				<h1>Daily Standup Draft</h1>
				<p>Generated at <code id="generatedAt"></code></p>
			</header>
			<main>
				<section>
					<h2>Yesterday</h2>
					<div id="yesterday"></div>
				</section>
				<section>
					<h2>Today</h2>
					<div id="today"></div>
				</section>
				<section>
					<h2>Blockers</h2>
					<p id="blockers">None reported</p>
				</section>
			</main>
			<div class="footer">
				<button class="secondary">Regenerate</button>
				<button id="copyButton">Copy Summary</button>
			</div>
			<script nonce="${nonce}">
				const vscode = acquireVsCodeApi();
				const state = ${serialized};
				document.getElementById('generatedAt').textContent = new Date(state.draft.generatedAt).toLocaleString();
				const yesterdayRoot = document.getElementById('yesterday');
				const todayRoot = document.getElementById('today');
				const renderTicket = (item) => {
					const container = document.createElement('label');
					container.className = 'ticket';
					const checkbox = document.createElement('input');
					checkbox.type = 'checkbox';
					checkbox.checked = true;
					checkbox.dataset.ticketId = item.ticket.id;
					container.appendChild(checkbox);
					const textWrapper = document.createElement('div');
					const title = document.createElement('strong');
					title.textContent = item.ticket.key + ' · ' + item.ticket.title;
					textWrapper.appendChild(title);
					const meta = document.createElement('span');
					meta.textContent = item.ticket.status.toUpperCase() + ' · ' + item.ticket.source;
					textWrapper.appendChild(meta);
					container.appendChild(textWrapper);
					return container;
				};
				state.draft.items.filter((item) => item.bucket === 'yesterday').forEach((item) => {
					yesterdayRoot.appendChild(renderTicket(item));
				});
				state.draft.items.filter((item) => item.bucket === 'today').forEach((item) => {
					todayRoot.appendChild(renderTicket(item));
				});
				document.getElementById('copyButton').addEventListener('click', () => {
					const summaryLines = [];
					summaryLines.push('Yesterday:');
					state.draft.items.filter((item) => item.bucket === 'yesterday').forEach((item) => {
						summaryLines.push('- ' + item.ticket.key + ': ' + item.ticket.title);
					});
					summaryLines.push('\nToday:');
					state.draft.items.filter((item) => item.bucket === 'today').forEach((item) => {
						summaryLines.push('- ' + item.ticket.key + ': ' + item.ticket.title);
					});
					const summary = summaryLines.join('\n');
					vscode.postMessage({ type: 'copy', summary });
				});
			</script>
		</body>
		</html>`;
	}

	private getNonce() {
		let text = '';
		const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
		for (let i = 0; i < 16; i++) {
			text += possible.charAt(Math.floor(Math.random() * possible.length));
		}
		return text;
	}
}
