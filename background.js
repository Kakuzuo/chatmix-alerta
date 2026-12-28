// Recebe o aviso de atendimento novo, toca UM apito e mostra notificação.
async function ensureOffscreen() {
  const contexts = await chrome.runtime.getContexts({ contextTypes: ["OFFSCREEN_DOCUMENT"] });
  if (contexts.length > 0) return;
  await chrome.offscreen.createDocument({
    url: "offscreen.html",
    reasons: ["AUDIO_PLAYBACK"],
    justification: "Tocar o apito de atendimento novo do ChatMix.",
  });
}

async function beep(volume) {
  await ensureOffscreen();
  await chrome.runtime.sendMessage({ type: "PLAY_BEEP", volume }).catch(() => {});
}

chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg.type === "TEST_BEEP") {
    chrome.storage.local.get({ volume: 0.8 }, (s) => beep(s.volume));
    return;
  }
  if (msg.type !== "CHATMIX_NEW_CHAT") return;

  chrome.storage.local.get({ enabled: true, volume: 0.8, notify: true }, (s) => {
    if (!s.enabled) return;
    beep(s.volume);
    if (s.notify) {
      chrome.notifications.create("chatmix-" + Date.now(), {
        type: "basic",
        iconUrl: "icons/icon128.png",
        title: "ChatMix: atendimento novo",
        message: "Entrou um chat novo esperando atendimento.",
        priority: 2,
      });
    }
    if (sender.tab && sender.tab.id) {
      chrome.action.setBadgeText({ tabId: sender.tab.id, text: "!" });
      chrome.action.setBadgeBackgroundColor({ tabId: sender.tab.id, color: "#d32f2f" });
      setTimeout(() => chrome.action.setBadgeText({ tabId: sender.tab.id, text: "" }), 30000);
    }
  });
});
