import * as utilities from "../utilities.js";
import { getRolimonsPlayerData } from "../csUserProfile.js";

async function updateUserProfileValues(userId) {
  document.getElementById("totalValue")?.parentElement.parentElement.remove();
  document.getElementById("totalRAP")?.parentElement.parentElement.remove();

  const userProfileValuesEnabled = await utilities.getOption("Values on User Pages");
  if (!userProfileValuesEnabled) return;

  const detailsInfo = document.querySelector(".flex-nowrap.gap-small.flex");

  if (!detailsInfo) return;
  const loadingSVG = await (await fetch(utilities.getURL(`/assets/loading.svg`))).text();
  if (!document.getElementById("totalValue")) {
    detailsInfo.insertAdjacentHTML(
      "beforeend",
      `<a aria-disabled="false" class="relative clip group/interactable focus-visible:outline-focus disabled:outline-none cursor-pointer relative flex justify-center items-center radius-circle stroke-none padding-left-medium padding-right-medium height-800 text-label-medium bg-shift-300 content-action-utility" href="https://www.rolimons.com/player/${userId}" style="text-decoration: none;"><div role="presentation" class="absolute inset-[0] transition-colors group-hover/interactable:bg-[var(--color-state-hover)] group-active/interactable:bg-[var(--color-state-press)] group-disabled/interactable:bg-none"></div><span class="text-no-wrap text-truncate-end" id="totalRAP"></span></a>`,
    );

    detailsInfo.insertAdjacentHTML(
      "beforeend",
      `<a aria-disabled="false" class="relative clip group/interactable focus-visible:outline-focus disabled:outline-none cursor-pointer relative flex justify-center items-center radius-circle stroke-none padding-left-medium padding-right-medium height-800 text-label-medium bg-shift-300 content-action-utility" href="https://www.rolimons.com/player/${userId}" style="text-decoration: none;"><div role="presentation" class="absolute inset-[0] transition-colors group-hover/interactable:bg-[var(--color-state-hover)] group-active/interactable:bg-[var(--color-state-press)] group-disabled/interactable:bg-none"></div><span class="text-no-wrap text-truncate-end" id="totalValue"></span></a>`,
    );
  }

  const playerData = await getRolimonsPlayerData(userId);
  const totalValueElement = document.getElementById("totalValue");
  const totalRAPElement = document.getElementById("totalRAP");
  if (totalValueElement && totalRAPElement) {
    if (playerData?.playerPrivacyEnabled) {
      totalValueElement.innerText = "Private";
      totalValueElement.title = "This user's inventory is private so value cannot be detected";
      totalRAPElement.innerText = "Private";
      totalRAPElement.title = "This user's inventory is private so RAP cannot be detected";
    } else if (
      playerData?.success &&
      Number.isFinite(playerData.value) &&
      Number.isFinite(playerData.rap)
    ) {
      totalValueElement.innerText = utilities.commafy(playerData.value) + " Value";
      totalValueElement.title = "The total amount of value this player has in their inventory";
      totalRAPElement.innerText = utilities.commafy(playerData.rap) + " RAP";
      totalRAPElement.title = "The total amount of RAP this player has in their inventory";
    } else {
      totalValueElement.innerText = "Unavailable";
      totalValueElement.title = "Rolimons could not provide this user's value";
      totalRAPElement.innerText = "Unavailable";
      totalRAPElement.title = "Rolimons could not provide this user's RAP";
    }
  }
}

export default updateUserProfileValues;
