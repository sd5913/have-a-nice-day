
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


