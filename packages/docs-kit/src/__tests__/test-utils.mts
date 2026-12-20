/** The item at {index} of {items}: a test fails here, naming the list's length, when it's missing */
function at<T>(items: ArrayLike<T> | undefined, index: number): T {
  const item = items?.[index];

  if (item === undefined) {
    throw new Error(
      `no item at ${index}: the list has ${items?.length ?? 'no'} items`,
    );
  }

  return item;
}

export { at };
