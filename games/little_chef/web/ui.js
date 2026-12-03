
// ========================================
// LITTLE CAT KITCHEN
// UI/UX & Animation Design
// Author: Chang Shu
// Version: 0.3 - Integration Bug Fix
// ========================================

(() => {
    "use strict";

    // 01. UI ELEMENTS

    const menu = document.getElementById("main-menu");
    const playButton = document.getElementById("menu-play");
    const helpButton = document.getElementById("menu-help");
    const settingsButton = document.getElementById("menu-settings");

    const intro = document.getElementById("intro");
    const beginButton = document.getElementById("begin");

    const settings = document.getElementById("menu-settings-dialog");

    const settingsClose = document.getElementById("menu-settings-close");

    const gameHelp = document.getElementById("help");
    const cameraButton = document.getElementById("cameraButton");

    let startingGame = false;
    let transitioning = false;

    // 02. GAME READINESS

    function isGameReady() {

        return window.kitchenReady === true ||
            document.querySelectorAll("#foods .food").length > 0;

    }

    function enablePlay() {

        playButton.disabled = false;

        console.log("[UI] Gameplay ready. Play enabled.");

    }

    playButton.disabled = !isGameReady();

    document.addEventListener("kitchen-ready", enablePlay);

    // Check again in case the game loaded before the UI

    if (isGameReady()) {
        enablePlay();
    }

    // 03. PLAY BUTTON

    playButton.addEventListener("click", () => {

        if (!isGameReady() || transitioning) {
            return;
        }

        startingGame = true;

        beginButton.textContent = "Let's Cook!";

        if (!intro.open) {
            gameHelp.click();
        }

        console.log("[UI] Play selected.");

    });

    // 04. HOW TO PLAY

    helpButton.addEventListener("click", () => {

        if (transitioning) return;

        startingGame = false;

        beginButton.textContent = "Back";

        if (!intro.open) {
            gameHelp.click();
        }

        console.log("[UI] Instructions opened.");

    });

    // 05. SETTINGS

    settingsButton.addEventListener("click", () => {

        if (transitioning) return;

        if (!settings.open) {
            settings.showModal();
        }

        console.log("[UI] Settings opened.");

    });

    settingsClose.addEventListener("click", () => {

        settings.close();

    });

    // 06. CANCEL INSTRUCTIONS

    intro.addEventListener("cancel", () => {

        startingGame = false;

    });

    // 07. START GAMEPLAY

    intro.addEventListener("close", () => {

        if (menu.hidden) return;

        if (!startingGame) {

            paused = true;
            return;

        }

        startingGame = false;
        transitioning = true;

        paused = true;

        const selectedMode = document.querySelector(
            'input[name="menu-input"]:checked'
        );

        if (
            selectedMode &&
            selectedMode.value === "hand" &&
            cameraButton.textContent.includes("Enable")
        ) {
            cameraButton.click();
        }

        menu.classList.add("menu-exit");

        const reduceMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        setTimeout(() => {

            menu.hidden = true;

            window.startKitchenSession?.();
            paused = false;
            transitioning = false;

            beginButton.textContent = "Let's Cook!";

            console.log("[UI] Gameplay successfully started.");

        }, reduceMotion ? 0 : 600);

    });

    // 08. INITIALIZATION COMPLETE

    console.log("[UI] Opening interface initialized.");

})();

