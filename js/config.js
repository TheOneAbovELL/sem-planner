/* App version and the online account service. The two Firebase values are public
   identifiers, not passwords: the database rules decide who can read what.
   If they are emptied the app works on this device only and shows no account screens. */
window.CONFIG = {
  version: '4.0.0',
  firebase: { apiKey: 'AIzaSyBz2m6Vaw7uFoQtPSYwK4hiiBUv4KxsI7M', projectId: 'sem-planner-9c5d6' }
};
