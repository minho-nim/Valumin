type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

// localStorage writes are atomic per key. Free space before growing other keys,
// then reverse completed writes if a subsequent operation fails.
export function writeBatch(store: Store, values: Record<string, string | null>) {
  const changes = Object.entries(values).map(([key, value]) => {
    const old = store.getItem(key);
    return { key, value, old, delta: (value?.length ?? 0) - (old?.length ?? 0) };
  }).filter(change => change.value !== change.old).sort((a, b) => a.delta - b.delta);
  const put = (key: string, value: string | null) =>
    value === null ? store.removeItem(key) : store.setItem(key, value);
  let done = 0;
  try {
    for (const change of changes) {
      put(change.key, change.value);
      done++;
    }
  } catch (cause) {
    const errors = [cause];
    for (let i = done - 1; i >= 0; i--) {
      const { key, old } = changes[i];
      try { put(key, old); } catch (error) { errors.push(error); }
    }
    if (errors.length > 1) throw new AggregateError(errors, '복구 실패');
    throw cause;
  }
}
