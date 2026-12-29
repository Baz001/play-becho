// Somebody tapped the link in the "Reset password" email. Supabase sends them here with a short lived key behind the #. It only goes back to Supabase, and out of the address bar right away.
const URL_ = 'https://tdgoaikzjnvkjxkpqlpw.supabase.co/auth/v1', KEY = 'sb_publishable_0_LxA3nPfAW8qPcUaQnAMw_PoQvH0uG'; // the public key, the same one that is in the game
const $ = id => document.getElementById(id), q = new URLSearchParams(location.hash.slice(1)), token = q.get('type') === 'recovery' && !q.get('error') ? q.get('access_token') : null;
history.replaceState(null, '', location.pathname);
const show = id => { for (const k of ['pick', 'done', 'old']) $(k).hidden = k !== id; $(id).querySelector(id === 'pick' ? 'input' : 'h2').focus(); };
const call = (path, method, body) => fetch(URL_ + path, { method, headers: { apikey: KEY, authorization: 'Bearer ' + token, 'content-type': 'application/json' }, body: body && JSON.stringify(body) });
$('see').onchange = e => { for (const k of ['a', 'b']) $(k).type = e.target.checked ? 'text' : 'password'; };
$('form').onsubmit = async e => {
  e.preventDefault(); const p = $('a').value, say = t => { $('note').textContent = t; }; say('');
  if (p.length < 8) return say('Use at least 8 characters.'); if (p !== $('b').value) return say("The two passwords aren't the same.");
  $('save').disabled = true; $('save').textContent = 'Saving...';
  try {
    const r = await call('/user', 'PUT', { password: p }), j = await r.json().catch(() => ({}));
    if (r.ok) { $('form').reset(); call('/logout?scope=global', 'POST').catch(() => {}); return show('done'); }
    if (j.error_code === 'same_password') say("That's your old password already. You can just log in with it."); else if (j.error_code === 'weak_password') say('That one is too easy to guess. Try a longer one.'); else if (r.status === 429) say('That was a lot of tries. Wait a minute and try again.'); else if (r.status === 401 || r.status === 403) return show('old'); else say("That didn't work. Try again in a minute.");
  } catch { say("Couldn't reach the server. Check your internet and try again."); } finally { $('save').disabled = false; $('save').textContent = 'Save it'; }
};
show(token ? 'pick' : 'old');
