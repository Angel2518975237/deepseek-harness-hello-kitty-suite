import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { test } from 'node:test';
import { apply } from '../lib/index.js';

function browser() {
  let plugin, tick, cleanup, response = { seq: 10, instance: 'first' };
  let notifications = 0;
  const requests = [];
  const React = {
    useState: value => [value, next => { if (next?.kind) notifications++; }],
    useEffect: effect => { cleanup = effect(); },
    createElement: component => typeof component === 'function' ? component() : null,
  };
  vm.runInNewContext(readFileSync(new URL('../lib/client.js', import.meta.url), 'utf8'), {
    window: { __ModuleLoader__: { load: row => { plugin = row.factory(() => React); } } },
    setInterval: fn => { tick = fn; return 1; },
    clearInterval() {},
    setTimeout: () => 1,
    clearTimeout() {},
    fetch: async (url, options) => {
      requests.push({ url, options });
      return { ok: true, json: async () => response };
    },
  });
  plugin.apply({
    interval: fn => { tick = fn; return () => {}; },
    timeout: () => () => {},
    slots: { inject: (_name, fn) => fn(), register: (_options, render) => render() },
  });
  return {
    tick: () => tick(), cleanup: () => cleanup(), requests,
    set: value => { response = value; },
    count: () => notifications,
  };
}

test('client loads and notifies once, with a mount-relative authenticated request', async () => {
  const b = browser();
  await b.tick();
  assert.equal(b.count(), 0);
  b.set({ seq: 11, instance: 'first' });
  await b.tick();
  await b.tick();
  assert.equal(b.count(), 1);
  assert.equal(new URL(b.requests[0].url, 'https://example.com/dsh/').pathname, '/dsh/api/hellokitty-notify');
  assert.equal(b.requests[0].options.credentials, 'same-origin');
});

test('reconnect resets the baseline even when the new host counter is higher', async () => {
  const b = browser();
  await b.tick();
  b.set({ seq: 20, instance: 'second' });
  await b.tick();
  assert.equal(b.count(), 0);
  b.set({ seq: 21, instance: 'second' });
  await b.tick();
  assert.equal(b.count(), 1);
});

test('legacy hosts recover from a counter reset', async () => {
  const b = browser();
  b.set({ seq: 10 });
  await b.tick();
  b.set({ seq: 0 });
  await b.tick();
  b.set({ seq: 1 });
  await b.tick();
  assert.equal(b.count(), 1);
  b.cleanup();
  b.set({ seq: 2 });
  await b.tick();
  assert.equal(b.count(), 1);
});

test('host publishes a new identity per activation and disposes its route', () => {
  function host() {
    let route, listener, removed = false;
    apply({
      on: (_event, fn) => { listener = fn; },
      effect: fn => { const dispose = fn(); dispose(); },
      webServer: { register: value => { route = value; return () => { removed = true; }; } },
    });
    function read() {
      let body;
      route.handler({}, { writeHead() {}, end: value => { body = JSON.parse(value); } });
      return body;
    }
    return { read, tick: () => listener(), removed };
  }
  const a = host(), b = host();
  assert.equal(a.read().seq, 0);
  a.tick();
  assert.equal(a.read().seq, 1);
  assert.notEqual(a.read().instance, b.read().instance);
  assert.equal(a.removed, true);
});
