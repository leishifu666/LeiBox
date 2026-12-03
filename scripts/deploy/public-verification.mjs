// A known pre-release payload can remain at the edge during its bounded TTL.
// Prove the new payload with a fresh request before waiting on ordinary URLs.
export async function verifyPublicRelease({
 route,
 expectedHash,
 previousHash,
 retired = false,
 read,
 maxWaitMs = 65000,
 retryMs = 1000,
}) {
 const matches = value => {
  if (retired) {
   return [404, 410].includes(value.status);
  }
  return value.status === 200 && value.hash === expectedHash;
 };
 const isPreviousRelease = value => (
  Boolean(previousHash) &&
  value.status === 200 &&
  value.hash === previousHash
 );

 let result = await read(false);
 if (matches(result)) {
  return;
 }
 if (!isPreviousRelease(result)) {
  throw new Error(`Public payload differs: ${route} (${result.status})`);
 }
 if (!matches(await read(true))) {
  throw new Error(`Fresh public payload differs: ${route}`);
 }

 const deadline = Date.now() + maxWaitMs;
 while (Date.now() < deadline) {
  const remainingMs = deadline - Date.now();
  await new Promise(resolve => setTimeout(resolve, Math.min(retryMs, remainingMs)));
  result = await read(false);
  if (matches(result)) {
   return;
  }
  if (!isPreviousRelease(result)) {
   throw new Error(`Public payload differs: ${route} (${result.status})`);
  }
 }
 throw new Error(`Public cache did not converge within ${maxWaitMs}ms: ${route}`);
}
