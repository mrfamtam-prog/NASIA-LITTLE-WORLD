
/* ==========================================
   NASIA SECRET WORLD
   PHASE 14: PHOTO REVEAL JAVASCRIPT
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    // ======================================
    // 01. GET HTML ELEMENTS
    // ======================================

    const revealButton = document.getElementById(
        "photo-reveal-button"
    );

    const revealView = document.getElementById(
        "photo-reveal-view"
    );

    const photo = document.getElementById(
        "nasia-photo"
    );


    // ======================================
    // 02. CHECK REQUIRED ELEMENTS
    // ======================================

    if (!revealButton || !revealView || !photo) {

        console.warn(
            "Photo Reveal: Required elements not found."
        );

        return;
    }


    // ======================================
    // 03. CONFIGURATION
    // ======================================

    const SHOW_TEXT = "Hide the Memory";

    const HIDE_TEXT = "Reveal a Special Memory";

    let isVisible = false;


    // ======================================
    // 04. UPDATE REVEAL STATE
    // ======================================

    function updateRevealState(show) {

        isVisible = Boolean(show);

        if (isVisible) {

            // Show photo section

            revealView.hidden = false;

            revealButton.textContent = SHOW_TEXT;

            revealButton.setAttribute(
                "aria-expanded",
                "true"
            );

            revealView.setAttribute(
                "aria-hidden",
                "false"
            );


            // Restart reveal animation

            revealView.classList.remove(
                "photo-revealing"
            );

            void revealView.offsetWidth;

            revealView.classList.add(
                "photo-revealing"
            );

        } else {

            // Hide photo section

            revealView.classList.remove(
                "photo-revealing"
            );

            revealView.hidden = true;

            revealButton.textContent = HIDE_TEXT;

            revealButton.setAttribute(
                "aria-expanded",
                "false"
            );

            revealView.setAttribute(
                "aria-hidden",
                "true"
            );

        }

    }


    // ======================================
    // 05. REVEAL BUTTON CLICK
    // ======================================

    revealButton.addEventListener("click", () => {

        updateRevealState(!isVisible);

    });


    // ======================================
    // 06. PHOTO LOADING CHECK
    // ======================================

    // The current HTML uses a div placeholder.
    // An error listener is only needed when
    // the actual photo is an image element.

    if (photo.tagName === "IMG") {

        photo.addEventListener("error", () => {

            console.warn(
                "Photo Reveal: Image could not be loaded. Check the image path."
            );

        });

        photo.addEventListener("load", () => {

            console.log(
                "Photo Reveal: Image loaded successfully."
            );

        });

    }


    // ======================================
    // 07. ACCESSIBILITY CONFIGURATION
    // ======================================

    revealButton.setAttribute(
        "aria-controls",
        "photo-reveal-view"
    );

    revealButton.setAttribute(
        "aria-expanded",
        "false"
    );

    revealView.setAttribute(
        "aria-hidden",
        "true"
    );


    // ======================================
    // 08. INITIALIZE PHOTO REVEAL
    // ======================================

    updateRevealState(false);


    // ======================================
    // 09. INITIALIZATION MESSAGE
    // ======================================

    console.log(
        "NASIA SECRET WORLD: Photo Reveal initialized."
    );

});
