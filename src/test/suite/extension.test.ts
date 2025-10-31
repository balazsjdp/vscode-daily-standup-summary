import * as assert from 'assert';
import * as vscode from 'vscode';

suite('Extension Test Suite', () => {
	vscode.window.showInformationMessage('Start all tests.');

	test('registers prepare standup command', async () => {
		await assert.doesNotReject(async () => {
			await vscode.commands.executeCommand('daily-standup-assistant.prepareStandup');
		});
	});
});
