// COLE OS MESMOS DADOS QUE ESTÃO NO index.html
const URL_SB = 'https://kspjotqsrilehcrqgyvo.supabase.co', CHAVE = 'sb_publishable_EZyenj-nM7Npuo8F2DnK2A_qitINkx0';

export async function onRequestGet({ request, env, params }) {
  const pagina = await env.ASSETS.fetch(new URL('/', request.url));
  if (!/^[0-9a-f-]{36}$/i.test(params.id)) return pagina;

  const r = await fetch(`${URL_SB}/rest/v1/rpc/ver_produto`, { method: 'POST',
    headers: { apikey: CHAVE, Authorization: `Bearer ${CHAVE}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ pid: params.id }) });
  const p = r.ok ? (await r.json())[0] : null;
  if (!p) return pagina;

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const titulo = `${p.nome}: ${p.preco} MT`;
  const metas = {
    'og:type': 'website', 'og:title': titulo, 'og:description': (p.descricao || '').slice(0, 150),
    'og:image': p.imagens?.[0] || '', 'og:url': request.url
  };

  return new HTMLRewriter()
    .on('title', { element: e => { e.setInnerContent(titulo); } })
    .on('head', { element: e => {
      for (const [k, v] of Object.entries(metas))
        e.append(`<meta property="${k}" content="${esc(v)}">`, { html: true });
    } })
    .transform(pagina);
}
