// js/commands/commandParser.js
export class CommandParser {
  static parse(input) {
    if (!input.startsWith('/')) return null;
    const trimmed = input.trim();
    const parts = trimmed.slice(1).match(/(?:[^\s"]+|"[^"]*")+/g) || [];
    const cmd = parts[0].toLowerCase();
    const args = parts.slice(1).map(arg => arg.replace(/^"(.*)"$/, '$1'));
    return { cmd, args, raw: trimmed };
  }

  static isCommand(input) {
    return input.startsWith('/');
  }
}