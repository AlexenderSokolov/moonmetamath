import { setTimeout as sleep } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';

export async function waitForPagesArtifact(listArtifacts, expectedId, { pause = sleep, log = console.log } = {}) {
  if (!/^[1-9][0-9]*$/.test(expectedId ?? '')) throw new Error('Missing or invalid uploaded Pages artifact ID.');

  const maxAttempts = 13;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const { artifacts } = await listArtifacts();
    const matches = artifacts.filter(artifact => artifact.name === 'github-pages');
    if (matches.length > 1) throw new Error('More than one github-pages artifact is visible in this run.');
    if (matches.length === 1) {
      if (String(matches[0].id) !== expectedId) {
        throw new Error('Visible github-pages artifact ' + matches[0].id + ' differs from upload ' + expectedId + '.');
      }
      log('Pages artifact ' + expectedId + ' is visible on lookup ' + attempt + '.');
      return;
    }
    if (attempt === maxAttempts) break;
    log('Pages artifact ' + expectedId + ' is pending (lookup ' + attempt + '/' + maxAttempts + ').');
    await pause(5000);
  }
  throw new Error('Pages artifact ' + expectedId + ' did not become visible after ' + maxAttempts + ' lookups.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { DefaultArtifactClient } = await import('@actions/artifact');
  const client = new DefaultArtifactClient();
  await waitForPagesArtifact(() => client.listArtifacts(), process.env.INPUT_ARTIFACT_ID);
}
