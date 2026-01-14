document.addEventListener('DOMContentLoaded', () => {
  const openSidebar = document.getElementById('openSidebar');
  if (openSidebar && chrome.sidePanel && chrome.sidePanel.open && chrome.windows) {
    openSidebar.addEventListener('click', () => {
      chrome.windows.getCurrent((win) => {
        chrome.sidePanel.open({ windowId: win.id });
      });
    });
  }
});
