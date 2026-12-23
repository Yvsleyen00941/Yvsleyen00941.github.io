// Takes a seasonal line off the page once its day has passed.
document.querySelectorAll('[data-tot]').forEach(function (el) {
  if (Date.now() > Date.parse(el.getAttribute('data-tot').replace('Z', ':00Z'))) el.hidden = true;
});
