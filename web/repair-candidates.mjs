export function recoverOverlappingCandidates(candidates, paths) {
  if (candidates.length !== 2) return null;
  const [first, second] = candidates;
  if (first.labels.length + second.labels.length > 64) return null;

  const bases = candidates.map(({ path_id, base }) => {
    const path = paths.find(item => item.path_id === path_id);
    return path?.[`${base}_base_id`] ?? null;
  });
  if (bases[0] === null || bases[0] !== bases[1]) return null;

  const kept_index = Number(second.labels.length > first.labels.length);
  const discarded_index = 1 - kept_index;
  const shorter = candidates[discarded_index].labels;
  if (!shorter.every((label, index) => label === candidates[kept_index].labels[index])) return null;

  return { kept_index, discarded_index, base_id: bases[0], reason: 'overlapping_candidates' };
}
