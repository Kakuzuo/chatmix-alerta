// Vigia a tela do ChatMix e avisa o background quando entra atendimento novo.
// Sinais observados (qualquer um que AUMENTAR dispara um único apito):
//  1) número entre parênteses no título da aba, ex.: "(123) Chat de atendimento"
//  2) contador/badge junto das abas "Andamento" e "Espera"
//  3) sumiço do texto "Ainda não há atendimentos por aqui" (lista deixou de estar vazia)
(() => {
  const SETTLE_MS = 3000;      // espera a tela carregar antes de gravar a base
  const COOLDOWN_MS = 6000;    // no máximo um apito a cada 6 segundos
  let baseline = null;
  let lastAlertAt = 0;
  let settings = { enabled: true };

  chrome.storage.local.get({ enabled: true }, (s) => { settings = s; });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.enabled) settings.enabled = changes.enabled.newValue;
  });

  function titleCount() {
    const m = document.title.match(/^\s*[\(\[]\s*(\d+)\s*[\)\]]/);
    return m ? parseInt(m[1], 10) : null;
  }

  function isVisible(el) {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return false;
    const st = getComputedStyle(el);
    return st.visibility !== "hidden" && st.display !== "none";
  }

  // Procura um numerozinho (badge) dentro/perto do elemento da aba.
  function badgeNear(tabEl) {
    const scopes = [tabEl, tabEl.parentElement].filter(Boolean);
    for (const scope of scopes) {
      const candidates = scope.querySelectorAll(
        '[class*="badge" i], [class*="count" i], [class*="contador" i], [class*="unread" i], span, sup, small'
      );
      for (const c of candidates) {
        if (c === tabEl || !isVisible(c)) continue;
        const txt = (c.textContent || "").trim();
        if (/^\d{1,4}$/.test(txt)) return parseInt(txt, 10);
      }
    }
    return null;
  }

  function tabBadge(label) {
    const els = document.querySelectorAll('button, a, [role="tab"], div, span, li');
    for (const el of els) {
      const txt = (el.textContent || "").trim();
      // elemento da aba: texto começa com o rótulo e é curto (rótulo + talvez número)
      if (txt === label || new RegExp("^" + label + "\\s*\\(?\\d{0,4}\\)?$").test(txt)) {
        if (!isVisible(el)) continue;
        const inline = txt.match(/(\d{1,4})\s*$/);
        if (inline && txt !== label) return parseInt(inline[1], 10);
        const badge = badgeNear(el);
        if (badge !== null) return badge;
        return 0; // aba existe, sem contador = zero
      }
    }
    return null; // aba não encontrada nesta tela
  }

  function emptyListGone() {
    const bodyText = document.body ? document.body.innerText : "";
    if (/Ainda n[ãa]o h[áa] atendimentos/i.test(bodyText)) return 0;
    return null; // sem o texto não dá pra concluir sozinho
  }

  function snapshot() {
    return {
      title: titleCount(),
      andamento: tabBadge("Andamento"),
      espera: tabBadge("Espera"),
      empty: emptyListGone(),
    };
  }

  function increased(now, before) {
    for (const key of ["title", "andamento", "espera"]) {
      if (now[key] !== null && before[key] !== null && now[key] > before[key]) return key;
    }
    // lista estava vazia e deixou de estar
    if (before.empty === 0 && now.empty === null && (now.andamento === null || now.andamento > 0)) {
      // só vale se a aba Andamento/Espera existe na tela (evita falso positivo em outra página)
      if (now.andamento !== null || now.espera !== null) return "lista";
    }
    return null;
  }

  function check() {
    const now = snapshot();
    chrome.storage.local.set({ lastSnapshot: { ...now, at: Date.now(), url: location.href } });
    if (!baseline) return;
    const signal = increased(now, baseline);
    // Atualiza a base sempre que algo muda, pra não apitar de novo pelo mesmo chat.
    baseline = now;
    if (!signal || !settings.enabled) return;
    const t = Date.now();
    if (t - lastAlertAt < COOLDOWN_MS) return;
    lastAlertAt = t;
    chrome.runtime.sendMessage({ type: "CHATMIX_NEW_CHAT", signal, snapshot: now }).catch(() => {});
  }

  // Base inicial depois que a tela assenta.
  setTimeout(() => { baseline = snapshot(); check(); }, SETTLE_MS);

  let debounce = null;
  const observer = new MutationObserver(() => {
    clearTimeout(debounce);
    debounce = setTimeout(check, 400);
  });
  observer.observe(document.documentElement, { childList: true, subtree: true, characterData: true });

  // Título da aba pode mudar sem mexer no corpo da página.
  setInterval(check, 1500);
})();
