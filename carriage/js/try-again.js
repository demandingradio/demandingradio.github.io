// Carriage: for things fetched by themselves, without your asking, that sometimes won't come (the line's down, say). After
// one has failed it's left alone for some seconds, then tried again: not every frame, and not never.
//   const again = tryAgain(8);    if (again.ready()) fetchIt().catch(() => again.failed());
export function tryAgain(seconds = 8) {
  let failedAt = -Infinity;
  return { ready: () => performance.now() - failedAt > seconds * 1000, failed: () => { failedAt = performance.now(); } };
}
