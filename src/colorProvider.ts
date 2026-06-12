import * as vscode from 'vscode';

// matches vec3(r, g, b) or vec4(r, g, b, a) with float/int literals
const VEC_COLOR_RE =
  /\b(vec[34])\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)/g;

function fmt(n: number): string {
  return parseFloat(n.toFixed(3)).toString();
}

export class GlslColorProvider implements vscode.DocumentColorProvider {
  provideDocumentColors(
    document: vscode.TextDocument
  ): vscode.ColorInformation[] {
    const results: vscode.ColorInformation[] = [];
    const text = document.getText();

    let match: RegExpExecArray | null;
    VEC_COLOR_RE.lastIndex = 0;
    while ((match = VEC_COLOR_RE.exec(text)) !== null) {
      const [full, type, rs, gs, bs, as_] = match;
      const r = parseFloat(rs);
      const g = parseFloat(gs);
      const b = parseFloat(bs);
      const a = type === 'vec4' ? parseFloat(as_ ?? '1') : 1;

      if ([r, g, b, a].some(v => isNaN(v) || v < 0 || v > 1)) {
        continue;
      }

      const start = document.positionAt(match.index);
      const end = document.positionAt(match.index + full.length);
      results.push(
        new vscode.ColorInformation(
          new vscode.Range(start, end),
          new vscode.Color(r, g, b, a)
        )
      );
    }

    return results;
  }

  provideColorPresentations(
    color: vscode.Color,
    context: { document: vscode.TextDocument; range: vscode.Range }
  ): vscode.ColorPresentation[] {
    const { red, green, blue, alpha } = color;
    const original = context.document.getText(context.range);
    const isVec4 = original.trimStart().startsWith('vec4');

    const label = isVec4
      ? `vec4(${fmt(red)}, ${fmt(green)}, ${fmt(blue)}, ${fmt(alpha)})`
      : `vec3(${fmt(red)}, ${fmt(green)}, ${fmt(blue)})`;

    return [new vscode.ColorPresentation(label)];
  }
}
