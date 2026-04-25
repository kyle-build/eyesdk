export function generateUniqueId(): string {
  return "id-" + Date.now() + "-" + Math.random().toString(36).substring(2, 9);
}

export function deepCopy<T>(value: T): T {
  const xMap = new Map<any, any>();

  function _deepClone<V>(v: V): V {
    if (typeof v !== "object" || v === null) {
      return v;
    }

    if (xMap.has(v)) {
      return xMap.get(v);
    }

    const result: any = Array.isArray(v) ? [] : ({} as Record<string, any>);
    xMap.set(v, result);

    for (const key in v as any) {
      if (Object.prototype.hasOwnProperty.call(v, key)) {
        result[key] = _deepClone((v as any)[key]);
      }
    }

    return result;
  }

  return _deepClone(value);
}

