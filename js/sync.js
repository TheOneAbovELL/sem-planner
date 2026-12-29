/* Accounts and cross-device sync over the Firebase Auth and Firestore web APIs.
   No SDK. Each user has one document holding their data, readable only by them. */
(function (root, factory) {
  'use strict';
  if (typeof module !== 'undefined' && module.exports) module.exports = factory(require('./logic.js'));
  else root.Sync = factory(root.Logic);
})(this, function (L) {
  'use strict';

  var AUTH_KEY = 'semsix.auth';
  var META_KEY = 'semsix.sync';

  var MESSAGES = {
    EMAIL_EXISTS: 'An account with this email already exists. Sign in instead.',
    EMAIL_NOT_FOUND: 'Wrong email or password.',
    INVALID_PASSWORD: 'Wrong email or password.',
    INVALID_LOGIN_CREDENTIALS: 'Wrong email or password.',
    INVALID_EMAIL: 'That email address is not valid.',
    WEAK_PASSWORD: 'Use a longer password.',
    USER_DISABLED: 'This account has been disabled.',
    TOO_MANY_ATTEMPTS_TRY_LATER: 'Too many attempts. Wait a few minutes and try again.',
    SIGNED_OUT: 'You have been signed out. Sign in again to keep syncing.',
    OFFLINE: 'No internet connection.'
  };
  var SESSION_OVER = /^(TOKEN_EXPIRED|USER_NOT_FOUND|USER_DISABLED|INVALID_REFRESH_TOKEN|INVALID_ID_TOKEN|SIGNED_OUT)/;

  function failure(code, status) {
    var key = String(code || '').split(/[ :]/)[0];
    var e = new Error(MESSAGES[key] || 'The account service could not be reached. Try again.');
    e.code = key;
    e.status = status;
    return e;
  }

  /* env: { config, fetch, storage, now } */
  function create(env) {
    var cfg = env.config || {}, now = env.now || Date.now;
    var authUrl = cfg.authUrl || 'https://identitytoolkit.googleapis.com/v1';
    var tokenUrl = cfg.tokenUrl || 'https://securetoken.googleapis.com/v1';
    var dbUrl = cfg.dbUrl || 'https://firestore.googleapis.com/v1';

    function load(key) {
      try { return JSON.parse(env.storage.getItem(key)); } catch (e) { return null; }
    }
    function keep(key, value) {
      try {
        if (value) env.storage.setItem(key, JSON.stringify(value));
        else env.storage.removeItem(key);
      } catch (e) { /* storage is blocked */ }
    }

    function request(url, options) {
      return env.fetch(url, options).then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (body) {
          if (res.ok) return body;
          var err = body.error || {};
          throw failure(err.message || err.status, res.status);
        });
      }, function () { throw failure('OFFLINE', 0); });
    }

    function auth(method, body) {
      return request(authUrl + '/accounts:' + method + '?key=' + encodeURIComponent(cfg.apiKey), {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
      });
    }

    function session(r) {
      var s = { uid: r.localId, email: r.email, idToken: r.idToken, refreshToken: r.refreshToken, expires: now() + (Number(r.expiresIn) || 3600) * 1000 };
      keep(AUTH_KEY, s);
      return s;
    }

    function token() {
      var s = load(AUTH_KEY);
      if (!s) return Promise.reject(failure('SIGNED_OUT'));
      if (s.expires - now() > 60000) return Promise.resolve(s);
      return request(tokenUrl + '/token?key=' + encodeURIComponent(cfg.apiKey), {
        method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(s.refreshToken)
      }).then(function (r) {
        s.idToken = r.id_token;
        s.refreshToken = r.refresh_token || s.refreshToken;
        s.expires = now() + (Number(r.expires_in) || 3600) * 1000;
        keep(AUTH_KEY, s);
        return s;
      });
    }

    function docUrl(uid) {
      return dbUrl + '/projects/' + cfg.projectId + '/databases/(default)/documents/users/' + encodeURIComponent(uid);
    }

    function pull(s) {
      return request(docUrl(s.uid), { headers: { Authorization: 'Bearer ' + s.idToken } }).then(function (doc) {
        var text = doc.fields && doc.fields.data && doc.fields.data.stringValue;
        var raw = text ? JSON.parse(text) : null;
        return { data: raw ? L.normalise(raw) : null, older: !!raw && raw.sem === undefined, updateTime: doc.updateTime };
      }, function (e) {
        if (e.status === 404) return { data: null, updateTime: null };
        throw e;
      });
    }

    /* The write only succeeds if nobody else wrote since we read. */
    function push(s, state, updateTime) {
      var guard = updateTime ? 'currentDocument.updateTime=' + encodeURIComponent(updateTime) : 'currentDocument.exists=false';
      return request(docUrl(s.uid) + '?' + guard, {
        method: 'PATCH', headers: { Authorization: 'Bearer ' + s.idToken, 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields: { data: { stringValue: JSON.stringify(state) } } })
      });
    }

    /* Returns the combined data. Call `done` once it is safely stored on the device. */
    function sync(local) {
      var attempts = 0;
      function once() {
        return token().then(function (s) {
          return pull(s).then(function (remote) {
            var meta = load(META_KEY);
            /* Without a branch the device holds nothing, so nothing counts as deleted here. */
            var base = meta && meta.uid === s.uid && local.branch ? meta.base : null;
            if (remote.older) L.keepNewer(base, remote.data);
            var merged = remote.data ? L.merge(base, local, remote.data) : local;
            var finish = function () {
              return { state: merged, done: function () { keep(META_KEY, { uid: s.uid, base: merged, at: now() }); } };
            };
            if (!merged.branch || (remote.data && L.same(merged, remote.data))) return finish();
            return push(s, merged, remote.updateTime).then(finish, function (e) {
              if ((e.status === 400 || e.status === 409 || e.status === 412) && ++attempts < 3) return once();
              throw e;
            });
          });
        }).catch(function (e) {
          if (SESSION_OVER.test(e.code)) { keep(AUTH_KEY, null); throw failure('SIGNED_OUT'); }
          throw e;
        });
      }
      return once();
    }

    return {
      enabled: !!(cfg.apiKey && cfg.projectId),
      user: function () { var s = load(AUTH_KEY); return s ? { uid: s.uid, email: s.email } : null; },
      /* The account the data on this device was last synced with, even after signing out. */
      owner: function () { var m = load(META_KEY); return m ? m.uid : null; },
      lastSync: function () { var m = load(META_KEY); return m ? m.at : 0; },
      signUp: function (email, password) { return auth('signUp', { email: email, password: password, returnSecureToken: true }).then(session); },
      signIn: function (email, password) { return auth('signInWithPassword', { email: email, password: password, returnSecureToken: true }).then(session); },
      resetPassword: function (email) { return auth('sendOobCode', { requestType: 'PASSWORD_RESET', email: email }); },
      signOut: function () { keep(AUTH_KEY, null); },
      forget: function () { keep(AUTH_KEY, null); keep(META_KEY, null); },
      /* Deletes the online copy, then the account. Needs the password again. */
      deleteAccount: function (password) {
        var me = load(AUTH_KEY);
        if (!me) return Promise.reject(failure('SIGNED_OUT'));
        return auth('signInWithPassword', { email: me.email, password: password, returnSecureToken: true }).then(function (r) {
          var s = session(r);
          return request(docUrl(s.uid), { method: 'DELETE', headers: { Authorization: 'Bearer ' + s.idToken } })
            .then(function () { return auth('delete', { idToken: s.idToken }); })
            .then(function () { keep(AUTH_KEY, null); keep(META_KEY, null); });
        });
      },
      sync: sync
    };
  }

  return { create: create };
});
