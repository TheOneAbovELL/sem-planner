/* App version and the online account service. The two Firebase values are public
   identifiers, not passwords: the database rules decide who can read what.
   While they are empty the app works on this device only and shows no account screens. */
window.CONFIG = {
  version: '2.0.0',
  firebase: { apiKey: '', projectId: '' }
};
