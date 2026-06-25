// One storage key is used so the app saves and restores one complete state object.
const STORAGE_KEY = "lootSplitterState";

// These variables hold the in-memory application state.
let loot = [];
let partySize = 1;

// DOM references use getElementById as required by the assignment.
let partySizeInput = document.getElementById("partySize");
let lootNameInput = document.getElementById("lootName");
let lootValueInput = document.getElementById("lootValue");
let lootQuantityInput = document.getElementById("lootQuantity");

let addLootButton = document.getElementById("addLootButton");
let splitLootButton = document.getElementById("splitLootButton");
let resetButton = document.getElementById("resetButton");

let message = document.getElementById("message");
let lootRows = document.getElementById("lootRows");
let noLootMessage = document.getElementById("noLootMessage");

let totalSection = document.getElementById("totalSection");
let totalLoot = document.getElementById("totalLoot");

let resultSection = document.getElementById("resultSection");
let lootPerMember = document.getElementById("lootPerMember");

// This function saves the current application state.
// It does not render or calculate totals because persistence is separate from UI rendering.
function saveState() {
    let appState = {
        loot: loot,
        partySize: partySize
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
}

// This helper checks whether a restored loot item is safe to use.
// Restored data is validated before it is allowed back into application state.
function isValidLootItem(item) {
    if (typeof item !== "object" || item === null) {
        return false;
    }

    if (typeof item.name !== "string" || item.name.trim() === "") {
        return false;
    }

    if (typeof item.value !== "number" || isNaN(item.value) || item.value < 0) {
        return false;
    }

    if (typeof item.quantity !== "number" || isNaN(item.quantity) || item.quantity < 1) {
        return false;
    }

    return true;
}

// This function restores state from localStorage when the page loads.
// It protects the app by ignoring malformed or invalid saved data.
function restoreState() {
    loot = [];
    partySize = 1;

    let savedState = localStorage.getItem(STORAGE_KEY);

    if (savedState === null) {
        partySizeInput.value = partySize;
        return;
    }

    try {
        let parsedState = JSON.parse(savedState);

        if (typeof parsedState !== "object" || parsedState === null) {
            partySizeInput.value = partySize;
            return;
        }

        if (Array.isArray(parsedState.loot)) {
            for (let i = 0; i < parsedState.loot.length; i++) {
                if (isValidLootItem(parsedState.loot[i])) {
                    let restoredItem = {
                        name: parsedState.loot[i].name.trim(),
                        value: parsedState.loot[i].value,
                        quantity: parsedState.loot[i].quantity
                    };

                    loot.push(restoredItem);
                }
            }
        }

        if (
            typeof parsedState.partySize === "number" &&
            !isNaN(parsedState.partySize) &&
            parsedState.partySize >= 1
        ) {
            partySize = parsedState.partySize;
        }

        partySizeInput.value = partySize;
    } catch (error) {
        // If stored data cannot be parsed, the app returns safely to default state.
        loot = [];
        partySize = 1;
        partySizeInput.value = partySize;
        localStorage.removeItem(STORAGE_KEY);
    }
}

// This function validates new loot before changing application state.
// Invalid input never enters the loot array.
function addLoot() {
    let name = lootNameInput.value.trim();
    let value = Number(lootValueInput.value);
    let quantity = Number(lootQuantityInput.value);

    if (name === "") {
        message.innerText = "Please enter a loot name.";
        return;
    }

    if (isNaN(value) || value < 0) {
        message.innerText = "Please enter a valid loot value.";
        return;
    }

    if (isNaN(quantity) || quantity < 1) {
        message.innerText = "Please enter a valid quantity.";
        return;
    }

    let lootItem = {
        name: name,
        value: value,
        quantity: quantity
    };

    loot.push(lootItem);

    lootNameInput.value = "";
    lootValueInput.value = "";
    lootQuantityInput.value = "";

    message.innerText = "Loot added successfully.";

    // Phase 3 lifecycle: mutate state, save state, then update the interface.
    saveState();
    updateUI();
}

// This function removes the selected item from the loot array.
// After the state changes, the app saves and then updates the UI.
function removeLoot(index) {
    loot.splice(index, 1);
    message.innerText = "Loot removed.";

    saveState();
    updateUI();
}

// This function updates party size state when the input changes.
// Only valid party size values are saved into durable state.
function updatePartySize() {
    let newPartySize = Number(partySizeInput.value);

    if (!isNaN(newPartySize) && newPartySize >= 1) {
        partySize = newPartySize;
        message.innerText = "";
        saveState();
    } else {
        message.innerText = "Please enter a valid party size.";
    }

    updateUI();
}

// This function clears in-memory state and persistent state.
// It allows the user to intentionally start over without refreshing the page.
function resetAll() {
    loot = [];
    partySize = 1;

    partySizeInput.value = partySize;
    lootNameInput.value = "";
    lootValueInput.value = "";
    lootQuantityInput.value = "";

    localStorage.removeItem(STORAGE_KEY);

    message.innerText = "All loot and saved data have been reset.";

    updateUI();
}

// This function is responsible for rendering and calculations.
// It does not save to localStorage, which keeps persistence separate from rendering.
function updateUI() {
    let currentPartySize = Number(partySizeInput.value);
    let validPartySize = !isNaN(currentPartySize) && currentPartySize >= 1;

    let total = 0;

    lootRows.innerHTML = "";

    // This traditional for loop calculates the total and renders the current loot array.
    for (let i = 0; i < loot.length; i++) {
        total += loot[i].value * loot[i].quantity;

        let row = document.createElement("div");
        row.className = "loot-row";

        let nameCell = document.createElement("div");
        nameCell.className = "loot-cell";
        nameCell.innerText = loot[i].name;

        let valueCell = document.createElement("div");
        valueCell.className = "loot-cell";
        valueCell.innerText = "$" + loot[i].value.toFixed(2);

        let quantityCell = document.createElement("div");
        quantityCell.className = "loot-cell";
        quantityCell.innerText = loot[i].quantity;

        let actionCell = document.createElement("div");
        actionCell.className = "loot-cell loot-actions";

        let removeBtn = document.createElement("button");
        removeBtn.innerText = "Remove";

        removeBtn.addEventListener("click", function () {
            removeLoot(i);
        });

        actionCell.appendChild(removeBtn);

        row.appendChild(nameCell);
        row.appendChild(valueCell);
        row.appendChild(quantityCell);
        row.appendChild(actionCell);

        lootRows.appendChild(row);
    }

    totalLoot.innerText = total.toFixed(2);

    if (loot.length === 0) {
        noLootMessage.classList.remove("hidden");
        totalSection.classList.add("hidden");
    } else {
        noLootMessage.classList.add("hidden");
        totalSection.classList.remove("hidden");
    }

    if (loot.length > 0 && validPartySize) {
        splitLootButton.disabled = false;
        resultSection.classList.remove("hidden");
        lootPerMember.innerText = (total / currentPartySize).toFixed(2);
    } else {
        splitLootButton.disabled = true;
        resultSection.classList.add("hidden");
        lootPerMember.innerText = "0.00";
    }
}

// The Split Loot button remains as part of the interface contract.
// It does not contain separate calculation logic.
function splitLoot() {
    updateUI();
}

// Event listeners are registered in JavaScript.
// No inline event handlers are used.
addLootButton.addEventListener("click", addLoot);
splitLootButton.addEventListener("click", splitLoot);
resetButton.addEventListener("click", resetAll);
partySizeInput.addEventListener("input", updatePartySize);

// Page load lifecycle: restore saved state first, then render the restored state.
restoreState();
updateUI();