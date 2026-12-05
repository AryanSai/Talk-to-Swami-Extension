"use strict";

function isRestrictedUrl(url) {
  if (!url) return true;
  return (
    url.startsWith("chrome://") ||
    url.startsWith("chrome-extension://") ||
    url.startsWith("edge://") ||
    url.startsWith("about:") ||
    url.startsWith("https://chrome.google.com/webstore") ||
    url.startsWith("https://chromewebstore.google.com")
  );
}

async function openFallbackPopup() {
  try {
    await chrome.windows.create({
      url: chrome.runtime.getURL("popup.html"),
      type: "popup",
      width: 440,
      height: 340,
      focused: true,
    });
  } catch (_) {}
}

chrome.action.onClicked.addListener(async (tab) => {
  if (!tab || typeof tab.id !== "number" || isRestrictedUrl(tab.url)) {
    await openFallbackPopup();
    return;
  }

  try {
    const [{ result: toggled }] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        if (typeof globalThis.__talkToSwamiToggle === "function") {
          globalThis.__talkToSwamiToggle();
          return true;
        }
        return false;
      },
    });

    if (!toggled) {
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ["quotes.js", "chitbox3d.js"],
      });

      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
          if (typeof globalThis.__talkToSwamiToggle === "function") {
            globalThis.__talkToSwamiToggle();
          }
        },
      });
    }
  } catch (_) {
    await openFallbackPopup();
  }
});
