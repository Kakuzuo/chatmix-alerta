const $ = (id) => document.getElementById(id);

chrome.storage.local.get({ enabled: true, notify: true, volume: 0.8, lastSnapshot: null }, (s) => {
  $("enabled").checked = s.enabled;
  $("notify").checked = s.notify;
  $("volume").value = Math.round(s.volume * 100);
  if (s.lastSnapshot) {
    const snap = s.lastSnapshot;
    const fmt = (v) => (v === null || v === undefined ? "—" : v);
    $("status").textContent =
      "Vigiando o ChatMix. Última leitura — título: " + fmt(snap.title) +
      " · Andamento: " + fmt(snap.andamento) + " · Espera: " + fmt(snap.espera) + ".";
  }
});

$("enabled").addEventListener("change", (e) => chrome.storage.local.set({ enabled: e.target.checked }));
$("notify").addEventListener("change", (e) => chrome.storage.local.set({ notify: e.target.checked }));
$("volume").addEventListener("input", (e) => chrome.storage.local.set({ volume: e.target.value / 100 }));
$("test").addEventListener("click", () => chrome.runtime.sendMessage({ type: "TEST_BEEP" }));
