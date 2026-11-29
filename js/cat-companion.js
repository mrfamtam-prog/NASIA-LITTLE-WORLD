
/* ==========================================
   NASIA SECRET WORLD
   PHASE 13: CAT COMPANION JAVASCRIPT
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    // ======================================
    // 01. GET HTML ELEMENTS
    // ======================================

    const cat = document.getElementById("cat-companion");
    const catVisual = document.getElementById("cat-visual");

    if (!cat || !catVisual) {
        console.warn("Cat Companion elements not found.");
        return;
    }


    // ======================================
    // 02. FLOWER BEHAVIOUR CONFIGURATION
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
    // 03. UPDATE CAT BEHAVIOUR
    // ======================================

    function updateCat(flowerName) {

        const selectedFlower = catBehaviours[flowerName];

        if (!selectedFlower) {

            resetCat();

            console.warn(
                `No cat behaviour configured for: ${flowerName}`
            );

            return;
        }

        // Set behaviour

        cat.dataset.behavior = selectedFlower.behavior;

        // Update accessible description

        catVisual.setAttribute(
            "aria-label",
            selectedFlower.message
        );

        // Restart animation

        cat.classList.remove("cat-active");

        void cat.offsetWidth;

        cat.classList.add("cat-active");

        console.log(
            `Cat behaviour changed: ${selectedFlower.behavior}`
        );
    }


    // ======================================
    // 04. RESET CAT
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
    // 05. FLOWER EXPERIENCE EVENT
    // ======================================

    document.addEventListener(
        "flowerExperienceOpened",
        (event) => {

            const flowerName = event.detail?.flower;

            if (!flowerName) {

                resetCat();

                console.warn(
                    "Cat Companion: Flower name not received."
                );

                return;
            }

            updateCat(flowerName);

        }
    );


    // ======================================
    // 06. RETURN TO FLOWER COLLECTION
    // ======================================

    document.addEventListener(
        "flowerCollectionReturned",
        () => {

            resetCat();

        }
    );


    // ======================================
    // 07. INITIAL STATE
    // ======================================

    resetCat();


    // ======================================
    // 08. INITIALIZATION MESSAGE
    // ======================================

    console.log(
        "NASIA SECRET WORLD: Cat Companion initialized."
    );

});
