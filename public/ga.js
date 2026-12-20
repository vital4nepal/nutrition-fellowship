// Kept out of index.html so the CSP needs no 'unsafe-inline'. GA4 enhanced measurement counts SPA route changes from history events.
// Nothing loads from Google until the visitor accepts the cookie banner: src/data/consent.js calls enable() after the choice.
// Only the live site reports. Preview deployments, localhost and the Pages address stay out of the production property.
(function () {
  var ID = 'G-P7HZ3CC2EC';
  var HOSTS = ['nutfellowship.com', 'www.nutfellowship.com'];
  var started = false;

  // Deletes the Google Analytics cookies the browser lets this page reach: the host and its parent
  // domain, at the root path and at every folder of the current path.
  function cleanCookies() {
    var domains = [window.location.hostname, '.' + window.location.hostname.replace(/^www\./, '')];
    var paths = ['/'];
    window.location.pathname.split('/').filter(Boolean).forEach(function (part) {
      paths.push(paths[paths.length - 1].replace(/\/$/, '') + '/' + part);
    });
    document.cookie.split(';').forEach(function (cookie) {
      var name = cookie.split('=')[0].trim();
      if (name === '_ga' || name.indexOf('_ga_') === 0 || name === '_gid') {
        paths.forEach(function (path) {
          var expired = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=' + path;
          document.cookie = expired;
          domains.forEach(function (domain) {
            document.cookie = expired + '; domain=' + domain;
          });
        });
      }
    });
  }

  window.nfAnalytics = {
    enable: function () {
      if (HOSTS.indexOf(window.location.hostname) === -1) {
        return;
      }
      window['ga-disable-' + ID] = false;
      if (started) {
        return;
      }
      started = true;
      window.dataLayer = window.dataLayer || [];
      function gtag() {
        window.dataLayer.push(arguments);
      }
      gtag('js', new Date());
      gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
      var script = document.createElement('script');
      script.async = true;
      script.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
      document.head.appendChild(script);
    },
    disable: function () {
      window['ga-disable-' + ID] = true;
      cleanCookies();
    },
  };
})();
