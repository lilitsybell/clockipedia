
/* ==========================================
   Secret Santa Configuration
========================================== */

const SECRET_SANTA_CONFIG = {
apiURL:
    "https://script.google.com/macros/s/AKfycbxRNRTBgafwXfEFrjt8k_E-6g9fnsOezObR4RBAs84h4TYm2YP0HmPkq5rf2s7UbToZJQ/exec",
    registrationDeadline:
        "2026-12-31T23:00:00-05:00",

    drawDate:
        "2027-01-01T00:00:00-05:00",
shippingDeadline:
    "2027-01-22T00:00:00-05:00",
    timeZone:
        "America/New_York",

    regions:[
        "USA",
        "Canada",
        "Europe",
        "Oceania"
    ]

};
let santaServerRegistrationOpen = false;
let santaSubmitting = false;
let santaRegistrationComplete = false;
/* ==========================================
   Initialize Page
========================================== */


document.addEventListener("DOMContentLoaded",()=>{

    /* Registration Form */

    const form =
        document.getElementById("santa-form");

    if(form){

        form.addEventListener(

            "submit",

            submitSantaRegistration

        );

    }


    /* Countdown */

    updateSantaCountdown();

    setInterval(

        updateSantaCountdown,

        1000

    );


    /* Participant Count */

    loadSantaStatus();

    setInterval(

        loadSantaStatus,

        60000

    );

});



/* ==========================================
   Countdown
========================================== */

function updateSantaCountdown(){

    const now = Date.now();

    const registrationDeadline =
        new Date(
            SECRET_SANTA_CONFIG.registrationDeadline
        ).getTime();

    const drawDate =
        new Date(
            SECRET_SANTA_CONFIG.drawDate
        ).getTime();

    const label =
        document.getElementById(
            "santa-countdown-label"
        );

    const status =
        document.getElementById(
            "santa-status"
        );

    let targetDate;

    /* Registration Open */

    if(now < registrationDeadline){

        targetDate = registrationDeadline;

        label.textContent =
            "REGISTRATION CLOSES IN";

status.textContent =

    santaServerRegistrationOpen

        ? "REGISTRATION OPEN"

        : "REGISTRATION UNAVAILABLE";

    }

    /* Registration Closed */

    else if(now < drawDate){

        targetDate = drawDate;

        label.textContent =
            "SECRET SANTA DRAW IN";

        status.textContent =
            "REGISTRATION CLOSED";

    }

    /* Draw Date Reached */

    else{

        targetDate = now;

        label.textContent =
            "IT'S TIME FOR SECRET SANTA!";

        status.textContent =
            "DRAW TIME REACHED";

    }


    /* Calculate Remaining Time */

    const remaining =
        Math.max(
            0,
            targetDate - now
        );

    const days =
        Math.floor(
            remaining / 86400000
        );

    const hours =
        Math.floor(
            (remaining / 3600000) % 24
        );

    const minutes =
        Math.floor(
            (remaining / 60000) % 60
        );

    const seconds =
        Math.floor(
            (remaining / 1000) % 60
        );


    /* Update Display */

    document.getElementById(
        "santa-days"
    ).textContent =
        formatSantaTime(days);

    document.getElementById(
        "santa-hours"
    ).textContent =
        formatSantaTime(hours);

    document.getElementById(
        "santa-minutes"
    ).textContent =
        formatSantaTime(minutes);

    document.getElementById(
        "santa-seconds"
    ).textContent =
        formatSantaTime(seconds);
updateSantaFormState();
}


/* ==========================================
   Format Countdown Numbers
========================================== */

function formatSantaTime(value){

    return String(value).padStart(2,"0");

}

/* ==========================================
   Load Secret Santa Status
========================================== */

async function loadSantaStatus(){

    const participantCount =
        document.getElementById(
            "santa-participant-count"
        );

    try{

        const response = await fetch(

            SECRET_SANTA_CONFIG.apiURL +

            "?action=status",

            {
                cache:"no-store"
            }

        );


        if(!response.ok){

            throw new Error(
                "Unable to load Secret Santa status."
            );

        }


        const data =
            await response.json();


        if(!data.success){

            throw new Error(
                data.message ||
                "Unable to load event status."
            );

        }


        /* Update Participant Count */

        participantCount.textContent =
            data.participantCount;


        /* Store Registration Status */

        santaServerRegistrationOpen =
            data.registrationOpen === true;
updateSantaFormState();

if(!santaSubmitting && !santaRegistrationComplete){

    const message =
        document.getElementById(
            "santa-form-message"
        );

    if(message && !message.classList.contains("santa-message-error")){

        showSantaMessage(

            santaServerRegistrationOpen
                ? ""
                : "Registration is currently unavailable.",

            ""

        );

    }

}

    }

    catch(error){

        console.error(
            "Secret Santa status error:",
            error
        );

        participantCount.textContent = "—";

        santaServerRegistrationOpen = false;
updateSantaFormState();
    }

}

/* ==========================================
   Send Secret Santa API Request
========================================== */

async function santaAPIRequest(data){

    const response = await fetch(

        SECRET_SANTA_CONFIG.apiURL,

        {

            method:"POST",

            headers:{

                "Content-Type":
                    "text/plain;charset=utf-8"

            },

            body:JSON.stringify(data),

            redirect:"follow"

        }

    );


    if(!response.ok){

        throw new Error(
            "Unable to connect to Secret Santa."
        );

    }


    return await response.json();

}

/* ==========================================
   Submit Secret Santa Registration
========================================== */

async function submitSantaRegistration(event){

    event.preventDefault();


    /* Prevent Duplicate Submissions */

    if(
        santaSubmitting ||
        santaRegistrationComplete ||
        !santaServerRegistrationOpen
    ){

        return;

    }


    const form =
        document.getElementById("santa-form");

    const formData =
        new FormData(form);


    /* Validate Shipping Regions */

    const shippingRegions =
        formData.getAll("shippingRegions");

    if(!shippingRegions.length){

        showSantaMessage(

            "Please select at least one region you are willing to ship to.",

            "error"

        );

        return;

    }


    /* Build Registration Data */

    const data = {

        ...Object.fromEntries(
            formData.entries()
        ),

        action:"register",

        shippingRegions:shippingRegions,

        consent:
            formData.has("consent")

    };


    /* Begin Submission */

    santaSubmitting = true;

    updateSantaFormState();

    showSantaMessage(
        "Submitting your registration...",
        "loading"
    );


    try{

        const result =
            await santaAPIRequest(data);


        if(!result.success){

            showSantaMessage(

                result.message ||
                "Unable to complete registration.",

                "error"

            );

            return;

        }


        /* Registration Saved */

        santaRegistrationComplete = true;

        form.reset();


        /* Show Confirmation Screen */

        showSantaRegistrationSuccess(

            result.emailSent === true

        );


        /* Refresh Participant Count */

        loadSantaStatus();

    }

    catch(error){

        console.error(
            "Secret Santa submission error:",
            error
        );

        showSantaMessage(

            "We couldn't confirm your submission. Please check your email before trying again.",

            "error"

        );

    }

    finally{

        santaSubmitting = false;

        updateSantaFormState();

    }

}

/* ==========================================
   Display Form Message
========================================== */

function showSantaMessage(message,type){

    const element =
        document.getElementById(
            "santa-form-message"
        );

    if(!element) return;


    element.textContent = message;

    element.className =
        "santa-form-message";


    if(type){

        element.classList.add(
            "santa-message-" + type
        );

    }

}

/* ==========================================
   Update Registration Form State
========================================== */

function updateSantaFormState(){

    const button =
        document.getElementById(
            "santa-submit"
        );

    if(!button) return;


    const deadline = new Date(

        SECRET_SANTA_CONFIG.registrationDeadline

    ).getTime();


    const registrationOpen =

        santaServerRegistrationOpen &&

        Date.now() < deadline;


    button.disabled =

        !registrationOpen ||

        santaSubmitting ||

        santaRegistrationComplete;


    if(santaSubmitting){

        button.textContent =
            "Submitting Registration...";

    }

    else if(!registrationOpen){

        button.textContent =
            "Registration Unavailable";

    }

    else{

        button.textContent =
            "🎁 Count Me In!";

    }

}

/* ==========================================
   Registration Success Screen
========================================== */

function showSantaRegistrationSuccess(emailSent){

    const container =
        document.getElementById(
            "santa-registration"
        );


    const panel =
        container.closest(".santa-panel");

    const heading =
        panel.querySelector(
            ".santa-panel-heading"
        );

    if(heading){

        heading.hidden = true;

    }


    container.innerHTML = `

        <div class="santa-success">

            <div class="santa-success-icon">

                ${emailSent ? "✉️" : "🎁"}

            </div>

            <p class="santa-section-label">

                ONE MORE STEP

            </p>

            <h2>

                ${emailSent

                    ? "Check Your Inbox!"

                    : "Registration Received!"

                }

            </h2>

            <p>

                ${emailSent

                    ? "Your Secret Santa registration has been received. We've sent you an email to verify your registration."

                    : "Your registration has been saved, but we couldn't send your verification email. Please contact the organizer."

                }

            </p>


            <div class="santa-success-steps">

                <h3>What happens next?</h3>

                <div class="santa-step">
                    <span>1</span>
                    <p>Open your verification email.</p>
                </div>

                <div class="santa-step">
                    <span>2</span>
                    <p>Click Verify My Registration.</p>
                </div>

                <div class="santa-step">
                    <span>3</span>
                    <p>Confirm your registration.</p>
                </div>

                <div class="santa-step">
                    <span>4</span>
                    <p>Wait for the January 1st draw!</p>
                </div>

            </div>


            <p class="santa-muted">

                Didn't receive an email?
                Check your spam or junk folder.
                Verification links expire after
                24 hours or when registration closes,
                whichever comes first.

            </p>


            <div class="santa-success-footer">

                🎄 Happy Holidays! 🎄

            </div>

        </div>

    `;


    panel.scrollIntoView({

        behavior:"smooth",

        block:"start"

    });

}
