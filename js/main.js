
/* ==========================================
   NASIA SECRET WORLD
   PHASE 06: FLOWER NAVIGATION SYSTEM
   CLEAN VERSION — SIX FLOWERS
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    "use strict";


    // ======================================
    // 01. GET HTML ELEMENTS
    // ======================================

    const flowerCards = document.querySelectorAll(".flower-card");

    const flowerCollection = document.getElementById(
        "flower-collection"
    );

    const flowerExperience = document.getElementById(
        "flower-experience"
    );

    const backButton = document.getElementById(
        "back-to-flowers"
    );

    const activeFlowerTitle = document.getElementById(
        "active-flower-title"
    );

    const activeFlowerDescription = document.getElementById(
        "active-flower-description"
    );

    const flowerStageCaption = document.getElementById(
        "flower-stage-caption"
    );


    // ======================================
    // 02. CHECK REQUIRED HTML ELEMENTS
    // ======================================

    if (
        !flowerCollection ||
        !flowerExperience ||
        !backButton ||
        !activeFlowerTitle ||
        !activeFlowerDescription ||
        !flowerStageCaption
    ) {

        console.error(
            "Flower Navigation: Required HTML elements are missing."
        );

        return;

    }


    // ======================================
    // 03. FLOWER INFORMATION
    // ======================================

    const flowerData = {

        rose: {
            title: "The Beautiful Rose",

            description:
                "A timeless flower with a story of its own.",

            caption:
                "Discover the timeless beauty of the rose."
        },


        tulip: {
            title: "The Elegant Tulip",

            description:
                "A little world filled with softness and elegance.",

            caption:
                "Enjoy the graceful beauty of the tulip."
        },


        lily: {
            title: "Double Oriental Lily",

            description:
                "An extraordinary flower with layers of beauty.",

            caption:
                "Discover the delicate beauty of the oriental lily."
        },


        "cherry-blossom": {
            title: "Cherry Blossom",

            description:
                "A magical moment surrounded by delicate blossoms.",

            caption:
                "Experience the gentle magic of cherry blossoms."
        },


        daisy: {
            title: "The Lovely Daisy",

            description:
                "A little flower that brings simple happiness.",

            caption:
                "Enjoy a little moment of happiness with the daisy."
        },


        sunflower: {
            title: "The Golden Sunflower",

            description:
                "A beautiful flower that always follows the sunshine.",

            caption:
                "Let the sunflower bring a little sunshine into your world."
        }

    };


    // ======================================
    // 04. OPEN FLOWER EXPERIENCE
    // ======================================

    function openFlowerExperience(flowerName) {

        const flower = flowerData[flowerName];


        if (!flower) {

            console.error(
                "Flower not found:",
                flowerName
            );

            return;

        }


        // UPDATE FLOWER INFORMATION

        activeFlowerTitle.textContent = flower.title;

        activeFlowerDescription.textContent =
            flower.description;

        flowerStageCaption.textContent =
            flower.caption;


        // HIDE FLOWER COLLECTION

        flowerCollection.hidden = true;


        // SHOW FLOWER EXPERIENCE

        flowerExperience.hidden = false;


        // SCROLL TO FLOWER EXPERIENCE

        window.scrollTo({

            top: flowerExperience.offsetTop,

            behavior: "smooth"

        });


        // NOTIFY FLOWER ANIMATION SYSTEMS

        document.dispatchEvent(

            new CustomEvent("flowerExperienceOpened", {

                detail: {

                    flower: flowerName

                }

            })

        );

    }


    // ======================================
    // 05. FLOWER CARD CLICK EVENTS
    // ======================================

    flowerCards.forEach((card) => {

        card.addEventListener("click", () => {

            const flowerName = card.dataset.flower;

            openFlowerExperience(flowerName);

        });

    });


    // ======================================
    // 06. BACK TO FLOWER COLLECTION
    // ======================================

    backButton.addEventListener("click", () => {


        // HIDE FLOWER EXPERIENCE

        flowerExperience.hidden = true;


        // SHOW FLOWER COLLECTION

        flowerCollection.hidden = false;


        // SCROLL BACK TO COLLECTION

        window.scrollTo({

            top: flowerCollection.offsetTop,

            behavior: "smooth"

        });


        // NOTIFY ALL FLOWER ANIMATION SYSTEMS

        document.dispatchEvent(

            new CustomEvent("flowerCollectionReturned")

        );

    });


    // ======================================
    // 07. INITIAL STATE
    // ======================================

    flowerExperience.hidden = true;


    // ======================================
    // 08. SYSTEM READY
    // ======================================

    console.log(
        "NASIA SECRET WORLD: Flower Navigation initialized successfully."
    );

});
