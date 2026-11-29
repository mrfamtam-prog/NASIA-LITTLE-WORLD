
/* ==========================================
   NASIA SECRET WORLD
   PHASE 13: FLOWER BLOOM JAVASCRIPT SYSTEM
========================================== */

(() => {

    "use strict";

    // ======================================
    // 01. FLOWER CONFIGURATION
    // ======================================

    const FLOWERS = {
        rose: {
            name: "Rose",
            petals: 12,
            description: "A beautiful rose, blooming with elegance.",
            angles: "radial"
        },

        tulip: {
            name: "Tulip",
            petals: 6,
            description: "A graceful tulip opening its petals.",
            angles: "tulip"
        },

        lily: {
            name: "Double Oriental Lily",
            petals: 12,
            description: "An elegant oriental lily in full bloom.",
            angles: "radial"
        },

        "cherry-blossom": {
            name: "Cherry Blossom",
            petals: 5,
            description: "Delicate cherry blossoms dancing in spring.",
            angles: "radial"
        },

        daisy: {
            name: "Daisy",
            petals: 12,
            description: "A cheerful daisy opening to the sunlight.",
            angles: "radial"
        },

        sunflower: {
            name: "Sunflower",
            petals: 16,
            description: "A radiant sunflower reaching for the light.",
            angles: "radial"
        }

    };


    // ======================================
    // 02. ELEMENT CREATOR
    // ======================================

    function createElement(tag, className) {

        const element = document.createElement(tag);

        if (className) {
            element.className = className;
        }

        return element;
    }


    // ======================================
    // 03. PETAL ANGLE CALCULATOR
    // ======================================

    function getPetalAngle(flowerType, index, count) {

        const flower = FLOWERS[flowerType];

        if (flower.angles === "tulip") {
            const startAngle = -50;
            const angleStep = 20;

            return startAngle + (index * angleStep);
        }

        return index * (360 / count);
    }


    // ======================================
    // 04. CREATE FLOWER PETALS
    // ======================================

    function createPetals(head, flowerType, count) {

        for (let i = 0; i < count; i++) {

            const petal = createElement(
                "div",
                "bloom-petal"
            );

            const angle = getPetalAngle(
                flowerType,
                i,
                count
            );

            petal.dataset.petal = String(i + 1);

            petal.style.setProperty(
                "--petal-index",
                i
            );

            petal.style.setProperty(
                "--petal-count",
                count
            );

            petal.style.setProperty(
                "--petal-angle",
                `${angle}deg`
            );

            petal.style.setProperty(
                "--petal-delay",
                `${i * 0.055}s`
            );

            petal.classList.add(
                `petal-${flowerType}`
            );

            petal.setAttribute(
                "aria-hidden",
                "true"
            );

            head.appendChild(petal);
        }
    }


    // ======================================
    // 05. CREATE FLOWER LEAVES
    // ======================================

    function createLeaves(plant) {

        const leftLeaf = createElement(
            "div",
            "bloom-leaf left"
        );

        const rightLeaf = createElement(
            "div",
            "bloom-leaf right"
        );

        leftLeaf.setAttribute(
            "aria-hidden",
            "true"
        );

        rightLeaf.setAttribute(
            "aria-hidden",
            "true"
        );

        plant.appendChild(leftLeaf);
        plant.appendChild(rightLeaf);
    }


    // ======================================
    // 06. BUILD FLOWER
    // ======================================

    function buildFlower(flowerType) {

        const flower = FLOWERS[flowerType];

        if (!flower) {

            console.warn(
                `Unknown flower type: ${flowerType}`
            );

            return null;
        }

        // Main scene

        const scene = createElement(
            "div",
            "bloom-scene"
        );

        scene.dataset.flower = flowerType;

        scene.setAttribute(
            "role",
            "img"
        );

        scene.setAttribute(
            "aria-label",
            `${flower.name} blooming animation`
        );


        // Plant container

        const plant = createElement(
            "div",
            "bloom-plant"
        );


        // Stem

        const stem = createElement(
            "div",
            "bloom-stem"
        );

        stem.setAttribute(
            "aria-hidden",
            "true"
        );


        // Leaves

        createLeaves(plant);


        // Flower head

        const head = createElement(
            "div",
            "bloom-head"
        );

        head.dataset.flower = flowerType;


        // Petals

        createPetals(
            head,
            flowerType,
            flower.petals
        );


        // Flower center

        const center = createElement(
            "div",
            "bloom-center"
        );

        center.setAttribute(
            "aria-hidden",
            "true"
        );

        head.appendChild(center);


        // Assemble plant

        plant.appendChild(stem);
        plant.appendChild(head);

        scene.appendChild(plant);

        return scene;
    }


    // ======================================
    // 07. RENDER FLOWER
    // ======================================

    function renderFlower(flowerType) {

        const visual = document.getElementById(
            "flower-visual"
        );

        if (!visual) {

            console.warn(
                "Flower Bloom: #flower-visual not found."
            );

            return false;
        }

        const scene = buildFlower(flowerType);

        if (!scene) {
            return false;
        }

        // Remove previous flower

        visual.replaceChildren();

        // Add new flower

        visual.appendChild(scene);

        // Store active flower

        visual.dataset.activeFlower = flowerType;

        return true;
    }


    // ======================================
    // 08. CLEAR FLOWER
    // ======================================

    function clearFlower() {

        const visual = document.getElementById(
            "flower-visual"
        );

        if (!visual) return;

        visual.replaceChildren();

        delete visual.dataset.activeFlower;
    }


    // ======================================
    // 09. FLOWER EXPERIENCE EVENT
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

            // Daisy is handled by its own particle engine.
            // Do not create the old Daisy bloom animation.

            if (flowerType === "daisy") {
                return;
            }

            // Other flowers continue using the original bloom system.

            renderFlower(flowerType);

        }
    );


    // ======================================
    // 10. RETURN TO FLOWER COLLECTION
    // ======================================

    document.addEventListener(
        "flowerCollectionReturned",
        () => {

            clearFlower();

        }
    );


    // ======================================
    // 11. PUBLIC API
    // ======================================

    window.NasiaFlowerBloom = {

        render: renderFlower,

        clear: clearFlower,

        flowers: FLOWERS

    };


    console.log(
        "NASIA SECRET WORLD: Flower Bloom System ready."
    );

})();
