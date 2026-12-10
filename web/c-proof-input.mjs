const decoder = new TextDecoder('utf-8', { ignoreBOM: true });

function isSeparated(text, offset) {
  return (offset === 0 || /\s/.test(text[offset - 1])) &&
    (offset + 2 === text.length || /\s/.test(text[offset + 2]));
}

export function isStandaloneCProof(bytes) {
  const text = decoder.decode(bytes);
  if (!text || /[^\x09\x0a\x0c\x0d\x20-\x7e]/.test(text)) return false;
  if (!text.includes('$[')) return true;

  // C also recognizes Begin, Skip and End include markers inside comments.
  const includeMarkup = /\s*(?:Begin|Skip|End)\s+\$\[/y;
  let inComment = false;
  for (const match of text.matchAll(/\$\(|\$\)|\$\[/g)) {
    const [token] = match;
    if (token === '$[') {
      if (!inComment) return false;
      continue;
    }
    if (!isSeparated(text, match.index)) return false;
    if (token === '$(') {
      if (inComment) return false;
      includeMarkup.lastIndex = match.index + token.length;
      if (includeMarkup.test(text)) return false;
      inComment = true;
    } else {
      if (!inComment) return false;
      inComment = false;
    }
  }
  return !inComment;
}
