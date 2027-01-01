import * as utilities from "./utilities.js";
import updateUserProfileValues from "./features/userProfileValues.js";
import updateUserProfileLinks from "./features/userProfileLinks.js";
import updateCatalogValues from "./features/catalogValues.js";
import updateAssetsLinks from "./features/assetLinks.js";
import updateUserProfileRoliBadges from "./features/userProfileRoliBadges.js";

export async function getRolimonsPlayerData(userId) {
  try {
    console.log("RoValk debug: content script fetching player info for", userId);
    const response = await fetch(`https://api.rolimons.com/players/v1/playerinfo/${userId}`);
    if (!response.ok) {
      console.log("RoValk debug: fetch failed with status", response.status);
      return null;
    }
    const data = await response.json();
    console.log("RoValk debug: content script got data", data);
    return data;
  } catch (error) {
    console.log("RoValk debug: content script fetch error", error);
    return null;
  }
}

utilities.developerLog(
  `%c${utilities.getExtensionTitle()} v${chrome.runtime.getManifest().version} has started!`,
  "color: #0084DD",
);
utilities.refreshData(update);

async function update() {
  console.log("RoValk debug: update function called", utilities.getPageType());
  if (utilities.getPageType() === "userProfile") {
    const userId = Number(location.pathname.match(/\/users\/(\d+)/)?.[1]);
    console.log("RoValk debug: detected userProfile, userId:", userId);
    if (!userId) return;
    updateUserProfileValues(userId);
    updateUserProfileLinks(userId);
    updateUserProfileRoliBadges(userId);
  }
  if (utilities.getPageType() === "userInventory") {
    updateCatalogValues();
    updateAssetsLinks();
  }
}

if (utilities.getPageType() === "userInventory") {
  utilities.waitForElm("#assetsItems").then((container) => {
    const observer = new MutationObserver((records) => {
      const addedPrice = records.some((record) =>
        [...record.addedNodes].some((node) => node.classList?.contains("item-card-price")),
      );
      if (addedPrice) update();
    });
    observer.observe(container, { childList: true, subtree: true });
  });
}

const updateListenerCategories = ["Values", "Links", "Other"];
chrome.runtime.onMessage.addListener(function (request, sender) {
  if (updateListenerCategories.indexOf(request) !== -1) {
    update();
  }
});
