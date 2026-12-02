
(() => {
  'use strict';

  const C = window.STUDYSONIC_PLUS_CONFIG || {};
  const $ = id => document.getElementById(id);
  let sb;

  const all = Array.from({ length: 19 }, (_, i) => ({
    label: i < 9
      ? `V0.${i + 1}`
      : i === 9
        ? 'V1'
        : `V1.${i - 9}`,
    file: `v${i + 1}.html`,
    bugged: [16, 17, 18].includes(i + 1)
  }));

  function msg(s) {
    $('message').textContent = s || '';
  }

  function deviceName() {
    const u = navigator.userAgent;

    if (/iPad/i.test(u) ||
        (/Macintosh/i.test(u) && navigator.maxTouchPoints > 1)) {
      return 'iPad';
    }

    if (/iPhone/i.test(u)) return 'iPhone';
    if (/Android/i.test(u)) return 'Android device';

    return 'Web browser';
  }

  async function hash() {
    let t = localStorage.getItem('ssplus_device_token');

    if (!t) {
      const b = crypto.getRandomValues(new Uint8Array(32));
      t = Array.from(b, x =>
        x.toString(16).padStart(2, '0')
      ).join('');

      localStorage.setItem('ssplus_device_token', t);
    }

    const d = await crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(t)
    );

    return Array.from(new Uint8Array(d), x =>
      x.toString(16).padStart(2, '0')
    ).join('');
  }

  async function boundary() {
    const r = await sb.rpc('get_public_boundary');

    return !r.error && r.data
      ? r.data
      : (C.DEFAULT_PUBLIC_BOUNDARY || 'V1');
  }

  async function load(user) {
    const { data: p, error } = await sb
      .from('user_profiles')
      .select('first_name,last_name,is_active,role')
      .eq('id', user.id)
      .single();

    if (error || !p) {
      throw Error('This account is not authorized for StudySonic+.');
    }

    if (
      !p.is_active ||
      (p.role !== 'admin' && p.role !== 'user')
    ) {
      throw Error('This account is not authorized for StudySonic+.');
    }

    const dh = await hash();

    const reg = await sb.rpc('register_device', {
      p_device_token_hash: dh,
      p_device_name: deviceName()
    });

    if (reg.error) throw Error(reg.error.message);

    if (reg.data && reg.data.ok === false) {
      throw Error(
        reg.data.message || 'This device is not authorized.'
      );
    }

    const b = await boundary();

    $('login').classList.add('hidden');
    $('library').classList.remove('hidden');
    $('logout').classList.remove('hidden');

    $('welcomeText').textContent =
      `Signed in as ${user.email || 'your authorized account'}.`;

    $('boundaryPill').textContent = `Public boundary: ${b}`;
    $('boundaryStat').textContent = b;
    $('deviceStat').textContent = 'Authorized';
    $('highestStat').textContent = 'All releases';
    $('count').textContent =
      `${all.length} releases · full archive access`;

    const grid = $('versions');
    grid.innerHTML = '';

    for (const v of all) {
      const card = document.createElement('article');
      card.className = 'version' + (v.bugged ? ' bugged' : '');

      const h = document.createElement('h3');
      h.textContent = v.label;

      const p = document.createElement('p');
      p.textContent = v.bugged
        ? 'BUGGED — do not use (source release warning)'
        : 'Included with your authorized account';

      const a = document.createElement('a');
      a.className = 'launch';
      a.textContent = v.bugged
        ? 'Open release (source warning) →'
        : 'Launch version →';

      // FIXED: assign the destination and append all card elements.
      a.href = v.file;
      card.append(h, p, a);
      grid.append(card);
    }

    $('notice').classList.add('hidden');
  }

  async function logout() {
    await sb.auth.signOut();
    location.reload();
  }

  async function init() {
    if (
      !window.supabase ||
      !C.SUPABASE_URL ||
      !C.SUPABASE_ANON_KEY
    ) {
      msg('Configuration error: check config.js');
      return;
    }

    sb = window.supabase.createClient(
      C.SUPABASE_URL,
      C.SUPABASE_ANON_KEY
    );

    $('loginForm').addEventListener('submit', async e => {
      e.preventDefault();

      msg('');
      $('loginBtn').disabled = true;
      $('loginBtn').textContent = 'Signing in…';

      try {
        const r = await sb.auth.signInWithPassword({
          email: $('email').value.trim(),
          password: $('password').value
        });

        if (r.error) throw r.error;

        await load(r.data.user);

      } catch (err) {
        await sb.auth.signOut();

        $('library').classList.add('hidden');
        $('login').classList.remove('hidden');
        $('logout').classList.add('hidden');

        msg(err.message || 'Sign-in failed.');

      } finally {
        $('loginBtn').disabled = false;
        $('loginBtn').textContent = 'Sign in →';
      }
    });

    $('logout').addEventListener('click', logout);

    const s = await sb.auth.getSession();

    if (s.data.session) {
      try {
        await load(s.data.session.user);
      } catch (e) {
        await sb.auth.signOut();
        msg(e.message);
      }
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
