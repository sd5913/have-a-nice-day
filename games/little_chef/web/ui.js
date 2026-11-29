
// ========================================
// Little Cat Kitchen
// Opening UI & Interaction Design
// Author: Chang Shu
// Version: 0.1
// ========================================

(() => {
    "use strict";

    // UI Elements
    const menu = document.getElementById("main-menu");
    const playButton = document.getElementById("menu-play");
    const helpButton = document.getElementById("menu-help");
    const settingsButton = document.getElementById("menu-settings");

    const intro = document.getElementById("intro");
    const settings = document.getElementById("menu-settings-dialog");
    const settingsClose = document.getElementById("menu-settings-close");

    const gameHelp = document.getElementById("help");
    const cameraButton = document.getElementById("cameraButton");

    let gameReady = false;
    let startingGame = false;

    playButton.disabled = true;

    // Wait for gameplay assets to finish loading
    document.addEventListener("kitchen-ready", () => {
        gameReady = true;
        playButton.disabled = false;

        console.log("[UI] Gameplay module ready");
    });

    // Play Button
    playButton.addEventListener("click", () => {

        if (!gameReady || startingGame) return;

        startingGame = true;

        document.getElementById("begin").textContent = "Let's Cook!";

        gameHelp.click();

    });

    // How to Play Button
    helpButton.addEventListener("click", () => {

        startingGame = false;

        document.getElementById("begin").textContent = "Back";

        gameHelp.click();

    });

    // Settings Button
    settingsButton.addEventListener("click", () => {

        if (!settings.open) {
            settings.showModal();
        }

    });

    // Close Settings
    settingsClose.addEventListener("click", () => {

        settings.close();

    });

    // Prevent accidental dismissal when starting
    intro.addEventListener("cancel", () => {
        startingGame = false;
    });

    // Handle instruction confirmation
    intro.addEventListener("close", () => {

        if (menu.hidden) return;

        if (!startingGame) {
            paused = true;
            return;
        }

        startingGame = false;
        paused = true;

        menu.classList.add("menu-exit");

        setTimeout(() => {

            menu.hidden = true;
            paused = false;

            document.getElementById("begin").textContent = "Let's Cook!";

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

            console.log("[UI] Gameplay started");

        }, 600);

    });

    console.log("[UI] Opening interface initialized");

})();
