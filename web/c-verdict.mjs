export function classifyC(stdout, stderr, exitCode, error, { requireProof = false } = {}) {
  const output = stdout + '\n' + stderr;
  if (error) return { status: error.code === 'ENOENT' ? 'not_available' : 'error', evidence: [error.message] };
  const lines = output.split(/\r?\n/);
  const toolFailures = lines.filter(line => /BUG CHECK|\*\*\* BUG #|Segmentation fault|program was aborted/i.test(line));
  if (toolFailures.length) return { status: 'error', evidence: toolFailures };
  const errors = lines.filter(line => /\?Error|\?Fatal/i.test(line));
  if (errors.length) return { status: 'invalid', evidence: errors };
  if (exitCode !== 0) return { status: 'error', evidence: [`process exit ${exitCode}`] };
  const finalLineWarning = /^\?Warning: the last line in file "[^"]+" is incomplete\.$/;
  const incomplete = lines.filter(line => !finalLineWarning.test(line) &&
    /\??Warning.*(?:incomplete|unproved|not proved)|proof.*(?:incomplete|not complete)|has not been proved/i.test(line));
  if (incomplete.length) return { status: 'incomplete', evidence: incomplete };
  if (requireProof) {
    const verifiedAt = stdout.search(/^MM>[ \t]*verify proof \*[ \t]*\r?$/im);
    if (verifiedAt >= 0) {
      const count = stdout.slice(0, verifiedAt).match(/^The source has \d+ statements; \d+ are \$a and (\d+) are \$p\.\r?$/m);
      if (count?.[1] === '0') return { status: 'incomplete', evidence: ['The source contains no $p statements.'] };
      const terminal = stdout.slice(verifiedAt).match(/^All proofs in the database were verified(?: in \d+(?:\.\d+)? s)?\.\r?$/m);
      if (count && terminal) return { status: 'valid', evidence: [terminal[0].trimEnd()] };
    }
    return { status: 'error', evidence: ['No recognized completion with a positive $p count; inspect raw output.'] };
  }
  const completion = lines.filter(line =>
    /All proofs in the database were verified|No \$p statements were found|No proofs were found/i.test(line));
  if (/MM>\s*verify proof \*/i.test(output) && completion.length) return { status: 'valid', evidence: completion };
  return { status: 'error', evidence: ['No recognized proof-verification completion; inspect raw output.'] };
}
