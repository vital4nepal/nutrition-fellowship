// Kept out of index.html so the CSP needs no 'unsafe-inline'. GA4 enhanced measurement counts SPA route changes from history events.
// Only the live site reports. Preview deployments, localhost and the Pages address stay out of the production property.
(function () {
  var ID = 'G-P7HZ3CC2EC';
  var HOSTS = ['nutfellowship.com', 'www.nutfellowship.com'];
  if (HOSTS.indexOf(window.location.hostname) === -1) {
    return;
  }
  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  gtag('js', new Date());
  gtag('config', ID);
  var script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
  document.head.appendChild(script);
})();
