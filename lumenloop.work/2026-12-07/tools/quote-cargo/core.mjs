export function inspectArgument(value) {
  const text = String(value);
  const nulAt = text.indexOf("\0");
  if (nulAt !== -1) {
    return { ok: false, error: `NUL at character ${nulAt + 1} cannot exist inside a command-line argument.` };
  }

  return {
    ok: true,
    text,
    characters: [...text].length,
    bytes: new TextEncoder().encode(text).length,
    posix: `'${text.replaceAll("'", `'"'"'`)}'`,
    powershell: quotePowerShell(text),
    optionLike: text.startsWith('-'),
  };
}

function quotePowerShell(text) {
  if (!/[\r\n]/.test(text)) return `'${text.replaceAll("'", "''")}'`;
  const pieces = text.split(/([\r\n])/).map(part => {
    if (part === '\r') return '[char]13';
    if (part === '\n') return '[char]10';
    return `'${part.replaceAll("'", "''")}'`;
  });
  return `(${pieces.join(' + ')})`;
}
