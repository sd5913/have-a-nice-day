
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


// ========================================
// GAMEPLAY VISUAL EFFECTS CONTROLLER
// Little Cat Kitchen
// UI/UX & Animation - Chang Shu
// v0.8.2 / v0.9 Integration
// ========================================

(function () {

    "use strict";

    const kitchen = document.querySelector("#kitchen");
    const bowl = document.querySelector("#bowl");
    const contents = document.querySelector("#contents");
    const recipe = document.querySelector("#recipe");
    const order = document.querySelector("#order");
    const action = document.querySelector("#action");

    if (
        !kitchen ||
        !bowl ||
        !contents ||
        !recipe ||
        !order ||
        !action
    ) return;

    // Prevent duplicate initialization

    if (document.querySelector("#gameplay-fx-layer")) {
        return;
    }

    // Independent visual effects layer

    const layer = document.createElement("div");

    layer.id = "gameplay-fx-layer";

    layer.setAttribute("aria-hidden", "true");

    kitchen.appendChild(layer);

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    let previousCount = contents.children.length;

    let previousChecks =
        recipe.querySelectorAll(".complete").length;

    let previousAction = action.textContent.trim();

    let orderWasComplete = false;

    const animationTimers = new WeakMap();


    // Temporary CSS animations

    function playEffect(element, className, duration) {

        if (!element || reducedMotion.matches) return;

        let timers = animationTimers.get(element);

        if (!timers) {

            timers = new Map();

            animationTimers.set(element, timers);

        }

        clearTimeout(timers.get(className));

        element.classList.remove(className);

        void element.offsetWidth;

        element.classList.add(className);

        timers.set(

            className,

            setTimeout(function () {

                element.classList.remove(className);

                timers.delete(className);

            }, duration)

        );

    }


    // Effect positioning

    function effectPosition(element) {

        const area = kitchen.getBoundingClientRect();

        const target = element.getBoundingClientRect();

        return {

            x: target.left - area.left + target.width / 2,

            y: target.top - area.top + target.height * 0.25

        };

    }


    // Sparkle particles

    function sparkleBurst(element, amount) {

        if (reducedMotion.matches) return;

        const position = effectPosition(element);

        for (let i = 0; i < amount; i++) {

            const sparkle = document.createElement("span");

            sparkle.className = "gameplay-sparkle";

            sparkle.textContent = i % 2 ? "✧" : "✦";

            const angle = Math.PI * 2 * i / amount;

            const distance =
                kitchen.clientWidth *
                (0.025 + Math.random() * 0.035);

            sparkle.style.left = position.x + "px";

            sparkle.style.top = position.y + "px";

            sparkle.style.setProperty(
                "--fx-x",
                Math.cos(angle) * distance + "px"
            );

            sparkle.style.setProperty(
                "--fx-y",
                Math.sin(angle) * distance + "px"
            );

            sparkle.style.animationDelay =
                i * 0.025 + "s";

            layer.appendChild(sparkle);

            setTimeout(function () {

                sparkle.remove();

            }, 1200);

        }

    }


    // Floating completion message

    function floatingText(element, message) {

        if (reducedMotion.matches) return;

        const position = effectPosition(element);

        const text = document.createElement("span");

        text.className = "gameplay-fx-text";

        text.textContent = message;

        text.style.left = position.x + "px";

        text.style.top = (position.y - 12) + "px";

        layer.appendChild(text);

        setTimeout(function () {

            text.remove();

        }, 1000);

    }


    // Ingredient and order feedback

    function updateIngredientEffects() {

        const count = contents.children.length;

        const slots =
            recipe.querySelectorAll(".order-icon");

        const completed =
            recipe.querySelectorAll(".order-icon.complete");

        const checks = completed.length;

        const isPreparing =
            action.textContent.trim() === "Mix ingredients";

        const orderComplete =
            slots.length > 0 &&
            checks === slots.length &&
            count === slots.length;


        // Successful ingredient drop

        if (isPreparing && count > previousCount) {

            playEffect(bowl, "fx-drop", 350);

            sparkleBurst(bowl, 3);

        }


        // Correct ingredient feedback

        if (isPreparing && checks > previousChecks) {

            const newChecks =
                Array.from(completed).slice(previousChecks);

            newChecks.forEach(function (slot) {

                playEffect(slot, "fx-check", 400);

            });

        }


        // Complete order feedback

        if (
            isPreparing &&
            orderComplete &&
            !orderWasComplete
        ) {

            playEffect(
                order,
                "fx-order-complete",
                700
            );

            sparkleBurst(order, 5);

        }

        previousCount = count;

        previousChecks = checks;

        orderWasComplete = orderComplete;

    }


    // Cooking stage feedback

    function updateCookingEffects() {

        const currentAction = action.textContent.trim();

        const isMixing = currentAction === "Hold to mix";

        bowl.classList.toggle(
            "fx-mixing",
            isMixing
        );

        action.classList.toggle(
            "fx-mixing-button",
            isMixing
        );


        // Cooking completion

        if (
            currentAction === "Serving shortly…" &&
            previousAction === "Hold to mix"
        ) {

            playEffect(
                bowl,
                "fx-cooking-complete",
                550
            );

            sparkleBurst(bowl, 8);

            floatingText(bowl, "All mixed!");

        }


        // Reset temporary effects between orders

        if (
            currentAction === "Mix ingredients" &&
            previousAction !== currentAction
        ) {

            layer.replaceChildren();

        }

        previousAction = currentAction;

    }


    // Observe existing gameplay states

    const ingredientObserver = new MutationObserver(
        updateIngredientEffects
    );

    ingredientObserver.observe(contents, {
        childList: true
    });

    ingredientObserver.observe(recipe, {
        childList: true
    });

    const cookingObserver = new MutationObserver(
        updateCookingEffects
    );

    cookingObserver.observe(action, {
        childList: true,
        characterData: true,
        subtree: true
    });


    // Initialize visual states

    updateIngredientEffects();

    updateCookingEffects();

    console.log(
        "[UI] Gameplay visual effects v0.8.2 integrated."
    );

})();


// ========================================
// SAVE & RESUME CONTROLLER
// Little Cat Kitchen
// UI/UX Design - Chang Shu
// Version 0.9.0
// ========================================

(function () {

    "use strict";

    // ========================================
    // 01. UI ELEMENTS
    // ========================================

    const menu =
        document.getElementById("main-menu");

    const continueButton =
        document.getElementById("menu-continue");

    const newGameButton =
        document.getElementById("menu-play");

    const savePreview =
        document.getElementById("menu-save-preview");

    const confirmDialog =
        document.getElementById("new-game-dialog");

    const confirmDetails =
        document.getElementById("new-game-save-details");

    const cancelButton =
        document.getElementById("new-game-cancel");

    const confirmButton =
        document.getElementById("new-game-confirm");

    const intro =
        document.getElementById("intro");

    const beginButton =
        document.getElementById("begin");

    const summary =
        document.getElementById("summary");

    const cameraButton =
        document.getElementById("cameraButton");

    if (
        !menu ||
        !continueButton ||
        !newGameButton ||
        !savePreview ||
        !confirmDialog ||
        !confirmDetails ||
        !cancelButton ||
        !confirmButton
    ) return;


    // ========================================
    // 02. STORAGE CONFIGURATION
    // ========================================

    const PROGRESS_KEY =
        "little-cat-kitchen-progress-v1";

    const STARTED_KEY =
        "little-cat-kitchen-started-v1";

    let transitioning = false;

    let pendingNewGame = false;

    let sessionStarted = false;


    // ========================================
    // 03. READ EXISTING GAME PROGRESS
    // ========================================

    function readSave() {

        try {

            const raw =
                localStorage.getItem(PROGRESS_KEY);

            if (!raw) return null;

            const parsed = JSON.parse(raw);

            if (
                !parsed ||
                typeof parsed !== "object" ||
                Array.isArray(parsed)
            ) return null;

            return cleanProgress(parsed);

        } catch (error) {

            console.warn(
                "[Save UI] Unable to read save.",
                error
            );

            return null;

        }

    }


    // ========================================
    // 04. DETECT REAL PLAYER PROGRESS
    // ========================================

    function hasSavedGame(data) {

        if (!data) return false;

        let previouslyStarted = sessionStarted;

        try {

            previouslyStarted =
                previouslyStarted ||
                localStorage.getItem(STARTED_KEY) === "1";

        } catch (error) {

            console.warn(
                "[Save UI] Storage unavailable."
            );

        }

        return (

            previouslyStarted ||

            data.day > 1 ||

            data.xp > 0 ||

            data.receipts.length > 0 ||

            data.claimed.length > 0 ||

            Object.values(data.bonds).some(
                value => value > 0
            )

        );

    }


    // ========================================
    // 05. FORMAT SAVE INFORMATION
    // ========================================

    function formatSave(data) {

        return (

            "Day " +

            data.day +

            " · " +

            data.receipts.length +

            " / 5 orders complete"

        );

    }


    // ========================================
    // 06. REFRESH MAIN MENU
    // ========================================

    function refreshSaveMenu() {

        const data = readSave();

        const exists = hasSavedGame(data);

        const ready =
            window.kitchenReady === true;

        continueButton.disabled =
            !exists || !ready || transitioning;

        newGameButton.disabled =
            !ready || transitioning;

        savePreview.classList.toggle(
            "has-save",
            exists
        );

        savePreview.classList.toggle(
            "no-save",
            !exists
        );

        if (exists) {

            savePreview.textContent =
                formatSave(data);

        } else {

            savePreview.textContent =
                "No saved game yet";

        }

        if (data && exists) {

            const familiarGuests =
                Object.values(data.bonds).filter(
                    value => value > 0
                ).length;

            confirmDetails.textContent =

                formatSave(data) +

                "\n" +

                data.xp +

                " XP · " +

                familiarGuests +

                " familiar guests";

        }

    }


    // ========================================
    // 07. MARK GAME AS STARTED
    // ========================================

    function markGameStarted() {

        sessionStarted = true;

        try {

            localStorage.setItem(
                STARTED_KEY,
                "1"
            );

        } catch (error) {

            console.warn(
                "[Save UI] Unable to save start marker.",
                error
            );

        }

    }


    // ========================================
    // 08. APPLY CONTROL PREFERENCE
    // ========================================

    function applyControlPreference() {

        const selectedMode =
            document.querySelector(
                'input[name="menu-input"]:checked'
            );

        if (
            selectedMode &&
            selectedMode.value === "hand" &&
            cameraButton &&
            cameraButton.textContent.includes("Enable")
        ) {

            cameraButton.click();

        }

    }


    // ========================================
    // 09. ENTER GAMEPLAY
    // ========================================

    function enterKitchen() {

        if (
            transitioning ||
            window.kitchenReady !== true
        ) return;

        transitioning = true;

        paused = true;

        markGameStarted();

        applyControlPreference();

        continueButton.disabled = true;

        newGameButton.disabled = true;

        menu.classList.add("menu-exit");

        const reduceMotion =
            window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches;

        setTimeout(function () {

            menu.hidden = true;
            window.startKitchenSession?.();

            paused = false;

            transitioning = false;

            // Resume completed-day summary
            // instead of replaying completed meals.

            if (
                stage === "closed" &&
                summary &&
                !summary.open
            ) {

                summary.showModal();

            }

            console.log(
                "[Save UI] Kitchen opened.",
                savedProgress.day,
                savedProgress.receipts.length
            );

        }, reduceMotion ? 0 : 600);

    }


    // ========================================
    // 10. CONTINUE EXISTING GAME
    // ========================================

    continueButton.addEventListener(
        "click",
        function () {

            if (
                continueButton.disabled ||
                transitioning
            ) return;

            const data = readSave();

            if (!hasSavedGame(data)) {

                refreshSaveMenu();

                return;

            }

            // Existing game.js has already restored
            // the saved day, XP, recipe and friendship.

            enterKitchen();

        }
    );


    // ========================================
    // 11. OPEN NEW GAME TUTORIAL
    // ========================================

    function openNewGameTutorial() {

        pendingNewGame = true;

        paused = true;

        beginButton.textContent = "Let's Cook!";

        if (!intro.open) {

            intro.showModal();

        }

    }


    // ========================================
    // 12. NEW GAME BUTTON
    // ========================================

    newGameButton.addEventListener(
        "click",
        function (event) {

            // Prevent the legacy Play handler
            // from running alongside this controller.

            event.preventDefault();

            event.stopImmediatePropagation();

            if (
                newGameButton.disabled ||
                transitioning ||
                window.kitchenReady !== true
            ) return;

            const data = readSave();

            if (hasSavedGame(data)) {

                refreshSaveMenu();

                if (!confirmDialog.open) {

                    confirmDialog.showModal();

                }

            } else {

                openNewGameTutorial();

            }

        },
        true
    );


    // ========================================
    // 13. CANCEL NEW GAME
    // ========================================

    cancelButton.addEventListener(
        "click",
        function () {

            confirmDialog.close();

            pendingNewGame = false;

            refreshSaveMenu();

            console.log(
                "[Save UI] Reset cancelled. Save preserved."
            );

        }
    );


    // ========================================
    // 14. CONFIRM NEW GAME
    // ========================================

    confirmButton.addEventListener(
        "click",
        function () {

            if (transitioning) return;

            // Reset only after explicit confirmation.

            try {

                const freshProgress =
                    cleanProgress(null);

                localStorage.setItem(
                    PROGRESS_KEY,
                    JSON.stringify(freshProgress)
                );

                try {

                    localStorage.removeItem(
                        STARTED_KEY
                    );

                } catch (markerError) {

                    console.warn(
                        "[Save UI] Start marker reset failed.",
                        markerError
                    );

                }

                // Reload so game.js initializes
                // all gameplay variables from the new save.

                window.location.reload();

            } catch (error) {

                console.error(
                    "[Save UI] Reset failed.",
                    error
                );

                confirmDetails.textContent =

                    "Unable to reset your saved game. " +

                    "Please check browser storage settings.";

            }

        }
    );


    // ========================================
    // 15. NEW GAME TUTORIAL CONFIRMATION
    // ========================================

    beginButton.addEventListener(
        "click",
        function (event) {

            if (!pendingNewGame) return;

            event.preventDefault();

            event.stopImmediatePropagation();

            pendingNewGame = false;

            intro.close();

            // Wait for the existing tutorial close
            // handlers to finish before entering gameplay.

            intro.addEventListener(
                "close",
                function () {

                    enterKitchen();

                },
                { once: true }
            );

        },
        true
    );


    // ========================================
    // 16. TUTORIAL CANCELLATION
    // ========================================

    intro.addEventListener(
        "cancel",
        function () {

            pendingNewGame = false;

        }
    );


    confirmDialog.addEventListener(
        "cancel",
        function () {

            pendingNewGame = false;

        }
    );


    // ========================================
    // 17. SYNCHRONIZE GAME READINESS
    // ========================================

    document.addEventListener(
        "kitchen-ready",
        refreshSaveMenu
    );


    window.addEventListener(
        "pageshow",
        refreshSaveMenu
    );


    // ========================================
    // 18. INITIALIZE SAVE MENU
    // ========================================

    refreshSaveMenu();

    console.log(
        "[Save UI] Save & Resume v0.9.0 initialized."
    );

})();


// ========================================
// ADAPTIVE MAIN MENU CONTROLLER
// Little Cat Kitchen
// UI/UX Design - Chang Shu
// Version 0.9.0.1
// ========================================

(function () {

    "use strict";

    const menu =
        document.getElementById("main-menu");

    const preview =
        document.getElementById("menu-save-preview");

    const playButton =
        document.getElementById("menu-play");

    const continueButton =
        document.getElementById("menu-continue");

    if (
        !menu ||
        !preview ||
        !playButton ||
        !continueButton
    ) return;


    // ========================================
    // 01. SWITCH MENU STATE
    // ========================================

    function updateMenuState() {

        const hasSave =
            preview.classList.contains("has-save");

        menu.classList.toggle(
            "menu-fresh",
            !hasSave
        );

        menu.classList.toggle(
            "menu-resume",
            hasSave
        );

        menu.dataset.menuState =
            hasSave ? "resume" : "fresh";


        // Update accessibility labels

        playButton.setAttribute(
            "aria-label",
            hasSave ? "New Game" : "Play"
        );

        continueButton.setAttribute(
            "aria-hidden",
            String(!hasSave)
        );

        preview.setAttribute(
            "aria-hidden",
            String(!hasSave)
        );

        menu.classList.remove(
            "menu-initializing"
        );

        console.log(
            "[Adaptive Menu] Current state:",
            hasSave ? "RESUME" : "FRESH"
        );

    }


    // ========================================
    // 02. OBSERVE EXISTING SAVE CONTROLLER
    // ========================================

    const observer = new MutationObserver(
        updateMenuState
    );

    observer.observe(preview, {

        attributes: true,

        attributeFilter: ["class"]

    });


    // ========================================
    // 03. SYNCHRONIZE GAME READINESS
    // ========================================

    document.addEventListener(
        "kitchen-ready",
        updateMenuState
    );

    window.addEventListener(
        "pageshow",
        updateMenuState
    );


    // ========================================
    // 04. INITIALIZE CORRECT MENU
    // ========================================

    updateMenuState();

    console.log(
        "[Adaptive Menu] v0.9.0.1 initialized."
    );

})();

