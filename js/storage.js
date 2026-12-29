/* Where your data lives: a working copy in localStorage, a second copy and
   daily snapshots in an IndexedDB database. Either one can rebuild the other. */
(function (root) {
  'use strict';
  var KEY = 'semsix.v1';
  var DAMAGED = KEY + '.damaged';
  var KEEP_DAYS = 14;
  var opening = null;

  function open() {
    if (opening) return opening;
    opening = new Promise(function (resolve, reject) {
      if (!root.indexedDB) return reject(new Error('no database'));
      var req = root.indexedDB.open('semsix', 1);
      req.onupgradeneeded = function () {
        req.result.createObjectStore('current');
        req.result.createObjectStore('days');
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
    return opening;
  }

  function run(store, mode, work) {
    return open().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(store, mode), result = work(tx.objectStore(store));
        tx.oncomplete = function () { resolve(result && result.result); };
        tx.onerror = tx.onabort = function () { reject(tx.error); };
      });
    });
  }

  /* The working copy. Unreadable data is set aside, never silently overwritten. */
  function read() {
    var raw = null;
    try {
      raw = root.localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      try { if (raw) root.localStorage.setItem(DAMAGED, raw); } catch (ignored) { /* storage is blocked */ }
      return null;
    }
  }

  /* Returns true if at least one copy was written. */
  function write(state, day) {
    var text = JSON.stringify(state), local = true;
    try { root.localStorage.setItem(KEY, text); } catch (e) { local = false; }
    var database = run('current', 'readwrite', function (s) { s.put(text, 'state'); })
      .then(function () {
        if (!state.branch) return;
        return run('days', 'readwrite', function (s) {
          s.put(text, day);
          var keys = s.getAllKeys();
          keys.onsuccess = function () { keys.result.sort().slice(0, -KEEP_DAYS).forEach(function (k) { s.delete(k); }); };
        });
      });
    /* Some browsers leave a database request unanswered. The working copy still counts. */
    var waited = new Promise(function (resolve) { setTimeout(function () { resolve(local); }, 3000); });
    return Promise.race([database.then(function () { return true; }, function () { return local; }), waited]);
  }

  function backup() {
    var copy = run('current', 'readonly', function (s) { return s.get('state'); })
      .then(function (text) { return text ? JSON.parse(text) : null; })
      .catch(function () { return null; });
    return Promise.race([copy, new Promise(function (resolve) { setTimeout(function () { resolve(null); }, 3000); })]);
  }

  function days() {
    return run('days', 'readonly', function (s) { return s.getAllKeys(); })
      .then(function (keys) { return (keys || []).sort().reverse(); })
      .catch(function () { return []; });
  }

  function day(date) {
    return run('days', 'readonly', function (s) { return s.get(date); })
      .then(function (text) { return text ? JSON.parse(text) : null; })
      .catch(function () { return null; });
  }

  /* Erasing is deliberate, so it removes the snapshots too. */
  function clearDays() {
    return run('days', 'readwrite', function (s) { s.clear(); }).catch(function () {});
  }

  /* Ask the browser not to clear this site's data when space runs low. */
  function protect() {
    var s = root.navigator && root.navigator.storage;
    if (!s || !s.persist) return Promise.resolve(false);
    return s.persisted().then(function (yes) { return yes || s.persist(); }).catch(function () { return false; });
  }

  root.Store = { KEY: KEY, read: read, write: write, backup: backup, days: days, day: day, clearDays: clearDays, protect: protect };
})(this);
