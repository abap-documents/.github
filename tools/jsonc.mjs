// The abaplint configurations are JSON with comments and, since abaplint reads
// them so, with commas before a closing bracket. One pass over the text that
// knows strings answers what it holds and where the array of "dependencies" is.
export function scan(text) {
  let plain = '';
  let array = null;
  let depth = 0;
  let key = null;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"') {
      let j = i + 1;
      while (j < text.length && text[j] !== '"') j += text[j] === '\\' ? 2 : 1;
      if (j >= text.length) throw new SyntaxError('a string is not closed');
      const string = text.slice(i, j + 1);
      if (depth === 1 && /^\s*:/.test(text.slice(j + 1))) key = JSON.parse(string);
      plain += string;
      i = j;
    } else if (ch === '/' && text[i + 1] === '/') {
      while (i < text.length && text[i] !== '\n') i++;
      plain += '\n';
    } else if (ch === '/' && text[i + 1] === '*') {
      const end = text.indexOf('*/', i + 2);
      if (end < 0) throw new SyntaxError('a comment is not closed');
      i = end + 1;
    } else {
      if (ch === '[' || ch === '{') {
        if (ch === '[' && depth === 1 && key === 'dependencies' && !array) array = { start: i, depth };
        depth++;
      } else if (ch === ']' || ch === '}') {
        depth--;
        if (array && array.end === undefined && depth === array.depth) array.end = i + 1;
        plain = plain.trimEnd();
        if (plain.endsWith(',')) plain = plain.slice(0, -1);
      }
      plain += ch;
    }
  }
  return { config: JSON.parse(plain), array };
}

export const parse = (text) => scan(text).config;
