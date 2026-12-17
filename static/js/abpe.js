(function () {
  'use strict';

  // Enables scroll animations only when this script actually runs
  document.documentElement.classList.add('js');

  // Mobile navigation
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('menu');
  if (toggle && nav) {
    var setOpen = function (open) {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      var en = document.documentElement.lang.indexOf('en') === 0;
      toggle.setAttribute('aria-label', open ? (en ? 'Close menu' : 'Cerrar menú') : (en ? 'Open menu' : 'Abrir menú'));
    };
    toggle.addEventListener('click', function () {
      setOpen(!nav.classList.contains('is-open'));
    });
    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') setOpen(false);
    });
  }

  // Remember the language the visitor chooses
  document.querySelectorAll('[data-lang]').forEach(function (link) {
    link.addEventListener('click', function () {
      try { window.localStorage.setItem('abpe-lang', link.getAttribute('data-lang')); } catch (error) { /* storage blocked */ }
    });
  });

  // Current year in the footer
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  // Captcha helpers: the widget adds a textarea with the visitor's token
  var captchaDone = function (formEl) {
    if (!formEl.querySelector('.h-captcha')) return true;
    var field = formEl.querySelector('textarea[name="h-captcha-response"]');
    return !!(field && field.value);
  };
  var captchaReset = function () {
    if (window.hcaptcha && typeof window.hcaptcha.reset === 'function') {
      try { window.hcaptcha.reset(); } catch (error) { /* widget not rendered */ }
    }
  };

  var siteLanguage = document.documentElement.lang.indexOf('en') === 0 ? 'Inglés' : 'Español';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Reading progress bar and header state
  var progress = document.querySelector('.progress');
  var header = document.querySelector('.site-header');
  var ticking = false;
  var onScroll = function () {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    if (progress) progress.style.transform = 'scaleX(' + (max > 0 ? window.scrollY / max : 0) + ')';
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 24);
    ticking = false;
  };
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  // Count-up numbers
  document.querySelectorAll('[data-count]').forEach(function (el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    if (reduceMotion || !target) return;
    var start = null;
    el.textContent = '0';
    var step = function (now) {
      if (start === null) start = now;
      var t = Math.min((now - start) / 1600, 1);
      el.textContent = String(Math.round(target * (1 - Math.pow(1 - t, 3))));
      if (t < 1) window.requestAnimationFrame(step);
    };
    window.setTimeout(function () { window.requestAnimationFrame(step); }, 500);
  });

  // Show-more toggles
  document.querySelectorAll('[data-toggle]').forEach(function (button) {
    var target = document.getElementById(button.getAttribute('data-toggle'));
    if (!target) return;
    button.addEventListener('click', function () {
      var open = target.hidden;
      target.hidden = !open;
      button.setAttribute('aria-expanded', String(open));
      button.textContent = open ? button.getAttribute('data-less') : button.getAttribute('data-more');
    });
  });

  // Hero network: nodes linked by lines in the brand colours
  var canvas = document.querySelector('.hero__net');
  if (canvas && canvas.getContext && !reduceMotion) {
    var ctx = canvas.getContext('2d');
    var palette = [[242, 195, 24], [238, 154, 95], [233, 104, 111], [230, 15, 126]];
    var nodes = [];
    var width = 0, height = 0, running = false, frame = 0;
    var pointer = { x: -9999, y: -9999 };
    var colorAt = function (x) {
      var t = Math.max(0, Math.min(0.999, x / width)) * (palette.length - 1);
      var i = Math.floor(t), f = t - i, a = palette[i], b = palette[i + 1];
      return [Math.round(a[0] + (b[0] - a[0]) * f), Math.round(a[1] + (b[1] - a[1]) * f), Math.round(a[2] + (b[2] - a[2]) * f)];
    };
    var resize = function () {
      var ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth; height = canvas.clientHeight;
      canvas.width = width * ratio; canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      var count = Math.max(24, Math.min(90, Math.round(width * height / 17000)));
      nodes = [];
      for (var i = 0; i < count; i++) {
        nodes.push({ x: Math.random() * width, y: Math.random() * height, vx: (Math.random() - 0.5) * 0.32, vy: (Math.random() - 0.5) * 0.32, r: 1.2 + Math.random() * 1.8 });
      }
    };
    var draw = function () {
      if (!running) return;
      ctx.clearRect(0, 0, width, height);
      var i, j, a, b, dx, dy, d, c;
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        a.x += a.vx; a.y += a.vy;
        if (a.x < 0 || a.x > width) a.vx *= -1;
        if (a.y < 0 || a.y > height) a.vy *= -1;
        dx = pointer.x - a.x; dy = pointer.y - a.y; d = Math.sqrt(dx * dx + dy * dy);
        if (d < 180 && d > 0) { a.x += dx / d * 0.35; a.y += dy / d * 0.35; }
      }
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        c = colorAt(a.x);
        for (j = i + 1; j < nodes.length; j++) {
          b = nodes[j];
          dx = a.x - b.x; dy = a.y - b.y; d = dx * dx + dy * dy;
          if (d < 22500) {
            ctx.strokeStyle = 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (0.5 * (1 - d / 22500)).toFixed(3) + ')';
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        ctx.fillStyle = 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',0.9)';
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, 6.2832); ctx.fill();
      }
      frame = window.requestAnimationFrame(draw);
    };
    var hero = canvas.closest('.hero');
    hero.addEventListener('pointermove', function (event) {
      var rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left; pointer.y = event.clientY - rect.top;
    });
    hero.addEventListener('pointerleave', function () { pointer.x = pointer.y = -9999; });
    window.addEventListener('resize', resize);
    resize();
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        var visible = entries[0].isIntersecting;
        if (visible && !running) { running = true; draw(); }
        if (!visible) { running = false; window.cancelAnimationFrame(frame); }
      }).observe(hero);
    } else { running = true; draw(); }
  }

  // Application pages: tabs between application types
  var done = document.querySelector('.apply__done');
  var tabs = document.querySelectorAll('.tab[data-tab]');
  if (tabs.length) {
    var showTab = function (name) {
      tabs.forEach(function (tab) {
        var active = tab.getAttribute('data-tab') === name;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', String(active));
      });
      document.querySelectorAll('form[data-gform]').forEach(function (f) { f.hidden = f.id !== 'form-' + name; });
      document.querySelectorAll('[data-for]').forEach(function (el) { el.hidden = el.getAttribute('data-for') !== name; });
      if (done) done.hidden = true;
    };
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () { showTab(tab.getAttribute('data-tab')); });
    });
    var wanted = (window.location.search.match(/[?&]type=(individual|company)/) || [])[1];
    showTab(wanted || 'individual');
  }

  // Checkbox groups: at least one required, and an optional maximum
  document.querySelectorAll('fieldset[data-max]').forEach(function (group) {
    var max = parseInt(group.getAttribute('data-max'), 10);
    group.addEventListener('change', function () {
      var boxes = group.querySelectorAll('input[type="checkbox"]');
      var checked = group.querySelectorAll('input[type="checkbox"]:checked').length;
      boxes.forEach(function (box) { box.disabled = !box.checked && checked >= max; });
    });
  });
  var groupsValid = function (f) {
    var ok = true;
    f.querySelectorAll('fieldset[data-required-group]').forEach(function (group) {
      var first = group.querySelector('input[type="checkbox"]');
      var any = group.querySelector('input[type="checkbox"]:checked');
      if (first) first.setCustomValidity(any ? '' : (document.documentElement.lang.indexOf('en') === 0 ? 'Choose at least one option.' : 'Elige al menos una opción.'));
      if (!any) ok = false;
    });
    return ok;
  };

  // Applications go to the association's Google Forms, so answers land in the same response sheets.
  // Google does not let another site read the result, so a copy is also sent by email through
  // Web3Forms. That copy is the one we can confirm: success is shown only when it is accepted.
  var labelFor = function (el) {
    var field = el.closest('.field');
    var label = field && (field.querySelector('label[for="' + el.id + '"]') || field.querySelector('legend'));
    return label ? label.childNodes[0].textContent.trim() : el.name;
  };
  document.querySelectorAll('form[data-gform]').forEach(function (f) {
    var note = f.querySelector('.form-light__status');
    f.addEventListener('change', function () { groupsValid(f); });
    f.addEventListener('submit', function (event) {
      event.preventDefault();
      groupsValid(f);
      if (!f.reportValidity()) return;
      if (!captchaDone(f)) { note.textContent = f.getAttribute('data-msg-captcha') || 'Completa la verificación antes de enviar.'; return; }
      var raw = new FormData(f);
      if (raw.get('botcheck')) return;
      var toGoogle = new URLSearchParams();
      var copy = new FormData();
      copy.append('Formulario', f.getAttribute('data-form-label') || 'Postulación');
      copy.append('Idioma de la web', siteLanguage);
      var seen = {};
      Array.prototype.forEach.call(f.elements, function (el) {
        if (el.name === 'pageHistory') { toGoogle.append(el.name, el.value); return; }
        if (!el.name || el.name.indexOf('entry.') !== 0) return;
        if ((el.type === 'checkbox' || el.type === 'radio') && !el.checked) return;
        toGoogle.append(el.name, el.value);
        var key = labelFor(el);
        seen[key] = seen[key] ? seen[key] + '; ' + el.value : el.value;
      });
      Object.keys(seen).forEach(function (key) { copy.append(key, seen[key]); });
      var replyTo = f.querySelector('input[type="email"]');
      if (replyTo && replyTo.value) copy.append('email', replyTo.value);
      copy.append('access_key', f.getAttribute('data-key'));
      copy.append('subject', f.getAttribute('data-subject') || 'Nueva postulación | Web ABPE');
      copy.append('from_name', 'Web ABPE · Postulaciones');
      var token = raw.get('h-captcha-response');
      if (token) copy.append('h-captcha-response', token);
      var button = f.querySelector('button[type="submit"]');
      button.disabled = true;
      note.textContent = f.getAttribute('data-msg-sending') || 'Enviando…';
      var google = fetch(f.getAttribute('data-gform'), { method: 'POST', mode: 'no-cors', body: toGoogle }).catch(function () {});
      var backup = fetch(f.getAttribute('data-endpoint'), { method: 'POST', headers: { Accept: 'application/json' }, body: copy })
        .then(function (response) { return response.json(); });
      Promise.all([google, backup])
        .then(function (results) {
          var result = results[1];
          if (!result || !result.success) throw new Error('send failed');
          f.reset();
          captchaReset();
          f.hidden = true;
          note.textContent = '';
          if (done) { done.hidden = false; done.scrollIntoView({ block: 'center' }); }
        })
        .catch(function () {
          captchaReset();
          note.textContent = f.getAttribute('data-msg-error') || 'No se pudo enviar. Inténtalo de nuevo en unos minutos.';
        })
        .then(function () { button.disabled = false; });
    });
  });

  // Contact form
  var form = document.querySelector('.contact-form');
  if (form) {
    var status = form.querySelector('.contact-form__status');
    var from = form.querySelector('select[name="escribe_desde"]');
    var orgField = form.querySelector('[data-org-field]');
    var fromField = form.querySelector('[data-from]');
    if (from && orgField) {
      var syncOrg = function () {
        var option = from.options[from.selectedIndex];
        var isOrg = !!option && option.hasAttribute('data-org');
        var input = orgField.querySelector('input');
        orgField.hidden = !isOrg;
        input.required = isOrg;
        if (!isOrg) input.value = '';
        if (fromField) fromField.classList.toggle('field--full', !isOrg);
      };
      from.addEventListener('change', syncOrg);
      syncOrg();
    }
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!form.reportValidity()) return;
      if (!captchaDone(form)) { status.textContent = form.getAttribute('data-msg-captcha') || 'Completa la verificación antes de enviar.'; return; }
      if (!form.dataset.key) {
        status.textContent = form.getAttribute('data-msg-error') || 'El formulario todavía no está conectado a un buzón.';
        return;
      }
      var raw = new FormData(form);
      if (raw.get('botcheck')) return;
      raw.delete('botcheck');
      var data = new FormData();
      data.append('Formulario', 'Contacto');
      data.append('Idioma de la web', siteLanguage);
      // Standard keys (name, email, message) let Web3Forms set the reply-to address;
      // the other fields are labelled with the visible question so the email reads naturally.
      Array.prototype.forEach.call(form.elements, function (el) {
        if (!el.name || el.type === 'checkbox' || el.name.indexOf('h-captcha') === 0 || el.name.indexOf('g-recaptcha') === 0) return;
        if (!el.value) return;
        var standard = el.name === 'name' || el.name === 'email' || el.name === 'message';
        data.append(standard ? el.name : labelFor(el), el.value);
      });
      if (raw.get('h-captcha-response')) data.append('h-captcha-response', raw.get('h-captcha-response'));
      data.append('access_key', form.dataset.key);
      data.append('subject', 'Nuevo mensaje desde el formulario de contacto | Web ABPE');
      data.append('from_name', 'Web ABPE · Contacto');
      var button = form.querySelector('button[type="submit"]');
      button.disabled = true;
      status.textContent = form.getAttribute('data-msg-sending') || 'Enviando…';
      fetch(form.dataset.endpoint, { method: 'POST', headers: { Accept: 'application/json' }, body: data })
        .then(function (response) {
          if (!response.ok) throw new Error('send failed');
          return response.json();
        })
        .then(function (result) {
          if (!result || !result.success) throw new Error('send failed');
          form.reset();
          captchaReset();
          if (from) from.dispatchEvent(new Event('change'));
          status.textContent = form.getAttribute('data-msg-ok') || 'Mensaje enviado. Te responderemos pronto.';
        })
        .catch(function () {
          status.textContent = form.getAttribute('data-msg-error') || 'No se pudo enviar. Inténtalo de nuevo en unos minutos.';
        })
        .then(function () { button.disabled = false; });
    });
  }

  // Reveal on scroll
  var items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-visible'); });
    return;
  }
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
  items.forEach(function (el) { observer.observe(el); });
})();
