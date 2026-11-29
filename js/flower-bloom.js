
/* ==========================================
   NASIA SECRET WORLD
   FLOWER BLOOM SYSTEM
   VERSION 02 — PARTICLE ENGINE INTEGRATION
========================================== */

(() => {

    "use strict";

    // ======================================
    // 01. FLOWER LIST
    // ======================================

    const FLOWERS = Object.freeze({

        rose: "Rose",
        tulip: "Tulip",
        lily: "Double Oriental Lily",
        "cherry-blossom": "Cherry Blossom",
        daisy: "Daisy",
        sunflower: "Sunflower"

    });


    // ======================================
    // 02. GET FLOWER VISUAL
    // ======================================

    function getFlowerVisual() {

        return document.getElementById("flower-visual");

    }


    // ======================================
    // 03. REMOVE OLD FLOWER ANIMATION
    // ======================================

    function clearOldFlowerAnimation() {

        const visual = getFlowerVisual();

        if (!visual) return;

        visual.querySelectorAll(
            ".bloom-scene, .bloom-petal, .bloom-leaf"
        ).forEach((element) => {

            element.remove();

        });

        delete visual.dataset.activeFlower;

    }


    // ======================================
    // 04. PARTICLE FLOWER REGISTRATION
    // ======================================

    function renderFlower(flowerType) {

        if (!FLOWERS[flowerType]) {

            console.warn(
                "Flower Bloom: Unknown flower type:",
                flowerType
            );

            return false;

        }

        // Never create the old CSS flower.
        // The individual Particle JS files
        // handle all six flower animations.

        clearOldFlowerAnimation();

        const visual = getFlowerVisual();

        if (visual) {

            visual.dataset.activeFlower = flowerType;

        }

        return true;

    }


    // ======================================
    // 05. CLEAR FLOWER
    // ======================================

    function clearFlower() {

        clearOldFlowerAnimation();

    }


    // ======================================
    // 06. FLOWER EXPERIENCE EVENT
    // ======================================

    document.addEventListener(
        "flowerExperienceOpened",
        (event) => {

            const flowerType = event.detail?.flower;

            if (!flowerType) {

                console.warn(
                    "Flower Bloom: No flower type received."
                );

                return;

            }

            renderFlower(flowerType);

        }
    );


    // ======================================
    // 07. RETURN TO FLOWER COLLECTION
    // ======================================

    document.addEventListener(
        "flowerCollectionReturned",
        () => {

            clearFlower();

        }
    );


    // ======================================
    // 08. PUBLIC API
    // ======================================

    window.NasiaFlowerBloom = {

        render: renderFlower,

        clear: clearFlower,

        flowers: FLOWERS

    };


    // ======================================
    // 09. SYSTEM READY
    // ======================================

    console.log(
        "NASIA SECRET WORLD: Particle Flower System ready."
    );

})();
