/**
 * How many milliseconds this thread has computed since {start}, another such time. A busy computer
 * makes a test wait, and doesn't change this.
 */
function computingTime(start = 0): number {
  const { user, system } = process.threadCpuUsage();

  return (user + system) / 1_000 - start;
}

export { computingTime };
