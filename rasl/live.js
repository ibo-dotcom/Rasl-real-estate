/* Which apartments and villas of a project are taken, read from the site's own public sales record.
   raslLive('mxsiraj01') -> {units:{'A-05-03':'held'|'sold'|'na'}, villas:{'17':'held'|'sold'}}, the same shape the app posts to an embedded page.
   Rejects when the record can't be read: the page must then say "ask", never "available". */
window.raslLive = async pid => {
  const K = 'sb_publishable_dxpf26f9ouYPLBDryIahKQ_53ZWlSIa';
  const r = await fetch('https://wmdegnafpgzhnpplnxqo.supabase.co/rest/v1/rasl_docs?select=id,data&col=eq.units&id=like.' + encodeURIComponent(pid + '_*'), { headers: { apikey: K } });
  if (!r.ok) throw new Error('status ' + r.status);
  const o = { units: {}, villas: {} }, two = n => String(n).padStart(2, '0');
  for (const d of await r.json()) {
    const tw = d.id.slice(pid.length + 1);
    for (const [k, s] of Object.entries(d.data && d.data.m || {})) {
      if (!['res', 'sold', 'na'].includes(s)) continue;
      const v = s === 'res' ? 'held' : s, m = k.match(/^(\d+)-(\d+)$/);
      if (tw === 'V') o.villas[k] = v; else if (m) o.units[tw + '-' + two(m[1]) + '-' + two(m[2])] = v;
    }
  }
  return o;
};
