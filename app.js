const tabs = document.getElementById("tabs");
const newTabButton = document.getElementById("newTab");
const addressForm = document.getElementById("addressForm");
const addressInput = document.getElementById("addressInput");
const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const startPage = document.getElementById("startPage");
const statusPage = document.getElementById("statusPage");
const statusTitle = document.getElementById("statusTitle");
const statusText = document.getElementById("statusText");
const statusIcon = document.getElementById("statusIcon");
const appMenu = document.getElementById("appMenu");
const menuButton = document.getElementById("menuButton");
const bookmarkButton = document.getElementById("bookmarkButton");
const reloadButton = document.getElementById("reloadButton");

let nextTabId = 2;
let activeTabId = "1";
const tabState = new Map([["1", { title: "New Tab", address: "firefox://" }]]);

function setActiveTab(tab) {
  document.querySelectorAll(".tab").forEach((item) => item.classList.remove("active"));
  tab.classList.add("active");
  activeTabId = tab.dataset.tabId;
  const state = tabState.get(activeTabId);
  addressInput.value = state.address;
  if (state.address === "firefox://") showStartPage();
  else showStatusPage(state.address);
}

function showStartPage() {
  startPage.classList.remove("hidden");
  statusPage.classList.add("hidden");
}

function showStatusPage(address) {
  let url;
  try {
    url = new URL(address);
  } catch {
    url = null;
  }

  startPage.classList.add("hidden");
  statusPage.classList.remove("hidden");
  const label = url ? url.hostname.replace(/^www\./, "") : address;
  statusIcon.textContent = label.charAt(0).toUpperCase();
  statusTitle.textContent = label || "Page preview";
  statusText.textContent = "This is a static browser UI demo. External websites are shown as navigation previews.";
}

tabs.addEventListener("click", (event) => {
  const closeButton = event.target.closest(".tab-close");
  const tab = event.target.closest(".tab");
  if (!tab) return;

  if (closeButton) {
    if (tabs.querySelectorAll(".tab").length === 1) {
      setActiveTab(tab);
      return;
    }
    const wasActive = tab.classList.contains("active");
    const tabId = tab.dataset.tabId;
    tabState.delete(tabId);
    tab.remove();
    if (wasActive) setActiveTab(tabs.querySelector(".tab"));
    return;
  }

  setActiveTab(tab);
});

newTabButton.addEventListener("click", () => {
  const tabId = String(nextTabId++);
  const tab = document.createElement("button");
  tab.type = "button";
  tab.className = "tab";
  tab.dataset.tabId = tabId;
  tab.innerHTML = '<span class="tab-favicon">F</span><span class="tab-title">New Tab</span><span class="tab-close" aria-label="Close tab">&times;</span>';
  tabs.appendChild(tab);
  tabState.set(tabId, { title: "New Tab", address: "firefox://" });
  setActiveTab(tab);
  searchInput.focus();
});

function navigate(address) {
  const trimmed = address.trim();
  if (!trimmed) return;

  let normalized = trimmed;
  if (!/^https?:\/\//i.test(trimmed) && !trimmed.startsWith("firefox://")) {
    const looksLikeDomain = /^(localhost(:\d+)?|(?:[^\s]+\.)+[^\s]+)(\/.*)?$/i.test(trimmed);
    normalized = looksLikeDomain
      ? `https://${trimmed}`
      : `https://search.brave.com/search?q=${encodeURIComponent(trimmed)}`;
  }

  if (normalized.startsWith("firefox://")) {
    addressInput.value = normalized;
    tabState.get(activeTabId).address = normalized;
    showStartPage();
    return;
  }

  addressInput.value = normalized;
  tabState.get(activeTabId).address = normalized;
  const tab = tabs.querySelector(".tab.active");
  tab.querySelector(".tab-title").textContent = new URL(normalized).hostname.replace(/^www\./, "");
  tabState.get(activeTabId).title = tab.querySelector(".tab-title").textContent;
  showStatusPage(normalized);
  window.open(normalized, "_blank", "noopener,noreferrer");
}

addressForm.addEventListener("submit", (event) => {
  event.preventDefault();
  navigate(addressInput.value);
});

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const query = searchInput.value.trim();
  if (!query) return;
  navigate(`https://search.brave.com/search?q=${encodeURIComponent(query)}`);
});

document.querySelectorAll(".shortcut").forEach((button) => {
  button.addEventListener("click", () => navigate(button.dataset.url));
});

document.getElementById("returnHome").addEventListener("click", () => {
  addressInput.value = "firefox://";
  tabState.get(activeTabId).address = "firefox://";
  tabs.querySelector(".tab.active .tab-title").textContent = "New Tab";
  showStartPage();
});

menuButton.addEventListener("click", (event) => {
  event.stopPropagation();
  appMenu.classList.toggle("hidden");
});

document.addEventListener("click", (event) => {
  if (!appMenu.contains(event.target) && event.target !== menuButton) {
    appMenu.classList.add("hidden");
  }
});

bookmarkButton.addEventListener("click", () => {
  bookmarkButton.classList.toggle("active");
});

reloadButton.addEventListener("click", () => {
  reloadButton.animate(
    [{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }],
    { duration: 300, easing: "ease-out" }
  );
  const address = addressInput.value;
  if (address !== "firefox://") showStatusPage(address);
});

document.getElementById("backButton").addEventListener("click", () => showStartPage());
document.getElementById("forwardButton").addEventListener("click", () => showStatusPage(addressInput.value));
