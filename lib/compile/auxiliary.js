/** A compilation-only overlay: local properties take precedence over the CSN. */
function auxiliaryModel(csn) {
  const proxies = new WeakMap();

  function wrap(source) {
    if (source === null || typeof source !== 'object') return source;
    if (proxies.has(source)) return proxies.get(source);
    const local = Array.isArray(source) ? new Array(source.length) : Object.create(null);
    Object.setPrototypeOf(local, Object.getPrototypeOf(source));
    const deleted = new Set();

    function original(key) {
      return deleted.has(key) ? undefined : Reflect.getOwnPropertyDescriptor(source, key);
    }

    function own(key) {
      const descriptor = Reflect.getOwnPropertyDescriptor(local, key)
        ?? original(key);
      return descriptor && {
        ...descriptor,
        ...(Object.hasOwn(local, key) ? {} : { configurable: true }),
        ...('value' in descriptor ? { value: wrap(descriptor.value) } : {}),
      };
    }

    function define(key, descriptor) {
      const length = Array.isArray(local) ? local.length : undefined;
      const result = Reflect.defineProperty(local, key, descriptor);
      if (result) deleted.delete(key);
      // Shrinking an array must also remove entries supplied by the source,
      // even if a later length increase would make them visible again.
      if (key === 'length' && length !== undefined && local.length < length) {
        for (const index of Reflect.ownKeys(source)) {
          if (typeof index === 'string' && String(Number(index) >>> 0) === index
            && Number(index) >= local.length && Number(index) < 2 ** 32 - 1) deleted.add(index);
        }
      }
      return result;
    }

    function prototype() {
      const parent = Object.getPrototypeOf(local);
      // Preserve class identity; CSN-local prototypes use the same overlay.
      return parent && Object.hasOwn(parent, 'constructor') ? parent : wrap(parent);
    }

    const proxy = new Proxy(local, {
      get(_, key, receiver) {
        const object = Object.hasOwn(local, key) ? local
          : original(key) ? source : prototype();
        return object === null ? undefined : wrap(Reflect.get(object, key, receiver));
      },
      set(_, key, value) {
        return define(key, {
          value: wrap(value), writable: true,
          configurable: Reflect.getOwnPropertyDescriptor(local, key)?.configurable ?? true,
          enumerable: own(key)?.enumerable ?? true,
        });
      },
      defineProperty: (_, key, descriptor) => define(key, {
        configurable: Reflect.getOwnPropertyDescriptor(local, key)?.configurable ?? true, ...descriptor,
        ...('value' in descriptor ? { value: wrap(descriptor.value) } : {}),
      }),
      deleteProperty(_, key) {
        if (!Reflect.deleteProperty(local, key)) return false;
        deleted.add(key);
        return true;
      },
      getOwnPropertyDescriptor: (_, key) => own(key),
      ownKeys: () => [...new Set([
        ...Reflect.ownKeys(source).filter(key => !deleted.has(key)), ...Reflect.ownKeys(local),
      ])],
      has: (_, key) => !!own(key) || (prototype() !== null && Reflect.has(prototype(), key)),
      getPrototypeOf: prototype,
      setPrototypeOf(_, parent) {
        for (let next = parent; next; next = Object.getPrototypeOf(next))
          if (next === proxy) return false;
        return Reflect.setPrototypeOf(local, parent);
      },
      // Freezing the overlay would require copying all fallback properties.
      preventExtensions: () => false,
    });
    proxies.set(source, proxy);
    proxies.set(proxy, proxy);
    return proxy;
  }

  return wrap(csn);
}

module.exports = auxiliaryModel;
