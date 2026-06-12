import * as vscode from 'vscode';
import { GlslColorProvider } from './colorProvider';

const GLSL_SELECTOR: vscode.DocumentSelector = [
  { language: 'glsl', scheme: 'file' },
  { language: 'vert', scheme: 'file' },
  { language: 'frag', scheme: 'file' },
  { pattern: '**/*.{glsl,vert,frag,geom,tesc,tese,comp}', scheme: 'file' },
];

export function activate(context: vscode.ExtensionContext) {
  const provider = new GlslColorProvider();
  const registration = vscode.languages.registerColorProvider(GLSL_SELECTOR, provider);
  context.subscriptions.push(registration);
}

export function deactivate() {}
