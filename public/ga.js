// Kept out of index.html so the CSP needs no 'unsafe-inline'. GA4 enhanced measurement counts SPA route changes from history events.
// Nothing loads from Google until the visitor accepts the cookie banner: src/data/consent.js calls enable() after the choice.
// Only the live site reports. Preview deployments, localhost and the Pages address stay out of the production property.
(function () {
  var ID = 'G-P7HZ3CC2EC';
  var HOSTS = ['nutfellowship.com', 'www.nutfellowship.com'];
  var started = false;

  function cleanCookies() {
    var domains = [window.location.hostname, '.' + window.location.hostname.replace(/^www\./, '')];
    document.cookie.split(';').forEach(function (cookie) {
      var name = cookie.split('=')[0].trim();
      if (name === '_ga' || name.indexOf('_ga_') === 0 || name === '_gid') {
        domains.forEach(function (domain) {
          document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=' + domain;
        });
        document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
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
