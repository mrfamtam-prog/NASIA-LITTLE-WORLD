
/* ==========================================
   NASIA SECRET WORLD
   PHASE 13: CAT COMPANION JAVASCRIPT
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    const cat = document.getElementById("cat-companion");
    const catVisual = document.getElementById("cat-visual");

    if (!cat || !catVisual) {
        console.warn("Cat Companion elements not found.");
        return;
    }

    // ======================================
    // FLOWER BEHAVIOUR CONFIGURATION
    // ======================================

    const catBehaviours = {
        rose: {
            behavior: "calm",
            message: "A peaceful moment beside a beautiful rose."
        },

        tulip: {
            behavior: "curious",
            message: "Someone is curious about this tulip!"
        },

        lily: {
            behavior: "sniff",
            message: "A little sniff of this lovely flower."
        },

        "cherry-blossom": {
            behavior: "watch",
            message: "Watching the delicate cherry blossoms."
        },

        daisy: {
            behavior: "happy",
            message: "This little cat is feeling happy!"
        },

        sunflower: {
            behavior: "playful",
            message: "Time for a little playful adventure!"
        }
    };

    // ======================================
    // UPDATE CAT BEHAVIOUR
    // ======================================

    function updateCat(flowerName) {

        const selectedFlower = catBehaviours[flowerName];

        if (!selectedFlower) {
            resetCat();
            return;
        }

        cat.dataset.behavior = selectedFlower.behavior;

        catVisual.setAttribute(
            "aria-label",
            selectedFlower.message
        );

        cat.classList.remove("cat-active");

        // Restart the CSS animation
        void cat.offsetWidth;

        cat.classList.add("cat-active");

        console.log(
            `Cat behaviour changed: ${selectedFlower.behavior}`
        );
    }

    // ======================================
    // RESET CAT
    // ======================================

    function resetCat() {

        cat.dataset.behavior = "calm";

        cat.classList.remove("cat-active");

        catVisual.setAttribute(
            "aria-label",
            "Little cat companion"
        );
    }

    // ======================================
    // FLOWER CARD CLICK
    // ======================================

    document.addEventListener("click", (event) => {

        const flowerCard = event.target.closest(".flower-card");

        if (!flowerCard) return;

        const flowerName = flowerCard.dataset.flower;

        if (!flowerName) return;

        updateCat(flowerName);

    });

    // ======================================
    // RETURN TO FLOWER COLLECTION
    // ======================================

    document.addEventListener(
        "flowerCollectionReturned",
        resetCat
    );

    // ======================================
    // INITIAL STATE
    // ======================================

    resetCat();

    console.log(
        "NASIA SECRET WORLD: Cat Companion initialized."
    );

});
