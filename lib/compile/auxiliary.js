/**
 * A compilation-only overlay for CSN objects and arrays, not a general-purpose
 * JavaScript membrane: native internal-slot objects such as Map/Date are not
 * supported. Functions and class prototypes retain their identity.
 */
function auxiliaryModel(csn) {
  const proxies = new WeakMap();

  function isIndex(key) {
    return typeof key === 'string' && String(Number(key) >>> 0) === key && Number(key) < 2 ** 32 - 1;
  }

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
      // A deleted source key stays hidden even after local reinsertion, so it
      // takes its new position in enumeration rather than its original one.
      // Shrinking an array must also remove entries supplied by the source,
      // even if a later length increase would make them visible again.
      if (key === 'length' && length !== undefined && local.length < length) {
        for (const index of Reflect.ownKeys(source)) {
          if (isIndex(index) && Number(index) >= local.length) deleted.add(index);
        }
      }
      return result;
    }

    function prototype() {
      const parent = Object.getPrototypeOf(local);
      // Preserve class identity; CSN-local prototypes use the same overlay.
      const constructor = parent && Reflect.getOwnPropertyDescriptor(parent, 'constructor')?.value;
      return typeof constructor === 'function' && constructor.prototype === parent ? parent : wrap(parent);
    }

    const proxy = new Proxy(local, {
      get(_, key, receiver) {
        const object = Object.hasOwn(local, key) ? local
          : original(key) ? source : prototype();
        return object === null ? undefined : wrap(Reflect.get(object, key, receiver));
      },
      set(_, key, value, receiver) {
        if (Object.hasOwn(local, key)) return Reflect.set(local, key, value, receiver);
        const descriptor = original(key);
        if (descriptor && receiver === proxy) {
          // Original properties, including frozen values and accessors, may
          // be shadowed without invoking a setter on the caller's model.
          return define(key, {
            value: wrap(value), writable: true, configurable: true, enumerable: descriptor.enumerable,
          });
        }
        if (descriptor) return Reflect.set(Object.create(null), key, value, receiver);
        return Reflect.set(prototype() ?? Object.create(null), key, value, receiver);
      },
      defineProperty(_, key, descriptor) {
        const current = own(key);
        const value = 'value' in descriptor ? wrap(descriptor.value) : undefined;
        // A proxy cannot substitute an object value in a non-configurable,
        // non-writable descriptor: the engine requires exact value identity.
        // Reject such requests before changing local state, rather than leaking
        // the caller's object or leaving a property behind after an invariant error.
        if ('value' in descriptor && value !== descriptor.value
          && !(descriptor.configurable ?? current?.configurable ?? true)
          && !(descriptor.writable ?? current?.writable)) return false;
        // Reflect applies partial descriptors correctly only once the fallback
        // property exists locally. Copy just this descriptor, without getters.
        if (!Object.hasOwn(local, key) && current) define(key, current);
        return define(key, {
          // Keep new overlay properties configurable unless explicitly locked;
          // wrapped object values would otherwise violate proxy invariants.
          configurable: Reflect.getOwnPropertyDescriptor(local, key)?.configurable ?? true, ...descriptor,
          ...('value' in descriptor ? { value } : {}),
        });
      },
      deleteProperty(_, key) {
        if (!Reflect.deleteProperty(local, key)) return false;
        deleted.add(key);
        return true;
      },
      getOwnPropertyDescriptor: (_, key) => own(key),
      ownKeys() {
        const keys = [...new Set([
          ...Reflect.ownKeys(source).filter(key => !deleted.has(key)), ...Reflect.ownKeys(local),
        ])];
        return keys.sort((a, b) => {
          const aIndex = isIndex(a), bIndex = isIndex(b);
          if (aIndex && bIndex) return Number(a) - Number(b);
          if (aIndex !== bIndex) return aIndex ? -1 : 1;
          return Number(typeof a === 'symbol') - Number(typeof b === 'symbol');
        });
      },
      has: (_, key) => !!own(key) || (prototype() !== null && Reflect.has(prototype(), key)),
      getPrototypeOf: prototype,
      setPrototypeOf(_, parent) {
        // A raw source object and its proxy denote the same node. Traverse
        // effective prototypes so source aliases cannot hide a proxy cycle.
        for (let next = parent; next; next = Object.getPrototypeOf(next)) {
          next = proxies.get(next) ?? next;
          if (next === proxy) return false;
        }
        return Reflect.setPrototypeOf(local, parent);
      },
      // Freezing the overlay would require copying all fallback properties.
      preventExtensions: () => false,
    });
    // Cache before any nested read. Both source aliases and already-wrapped
    // values resolve to this proxy, including back-edges in circular graphs.
    proxies.set(source, proxy);
    proxies.set(proxy, proxy);
    return proxy;
  }

  return wrap(csn);
}

module.exports = auxiliaryModel;
