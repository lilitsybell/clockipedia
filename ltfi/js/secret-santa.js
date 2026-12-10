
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
let santaServerRegistrationOpen = true;
let santaSubmitting = false;
let santaRegistrationComplete = false;
let santaVerificationToken = null;
let santaVerifying = false;
let santaShippingToken = null;
let santaShipping = false;
let santaShippingPage = false;
let santaVerificationPage = false;
/* ==========================================
   Initialize Page
========================================== */

document.addEventListener("DOMContentLoaded",()=>{

    /* Check For Shipping Link */

    santaShippingPage =
        initializeSantaShipping();


    /* Check For Verification Link */

    santaVerificationPage =
        !santaShippingPage &&
        initializeSantaVerification();


    /* Initialize Registration Form */

    if(!santaShippingPage && !santaVerificationPage){

        const form =
            document.getElementById(
                "santa-form"
            );

        if(form){

            form.addEventListener(

                "submit",

                submitSantaRegistration

            );

        }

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

        : "REGISTRATION CLOSED";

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

if(
    !santaSubmitting &&
    !santaRegistrationComplete &&
    !santaVerificationPage &&
    !santaShippingPage
){

    const message =
        document.getElementById(
            "santa-form-message"
        );

    if(message && !message.classList.contains("santa-message-error")){

        showSantaMessage(

            santaServerRegistrationOpen
                ? ""
                : "Registration is currently closed.",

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
            "Registration Closed";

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

/* ==========================================
   Detect Verification Link
========================================== */

function initializeSantaVerification(){

    const params =
        new URLSearchParams(
            window.location.search
        );


    if(!params.has("verify")){

        return false;

    }


    santaVerificationToken =
        params.get("verify");


    /* Remove Token From Address Bar */

    const cleanURL =
        new URL(window.location.href);

    cleanURL.searchParams.delete("verify");

    window.history.replaceState(

        {},

        "",

        cleanURL.pathname +
        cleanURL.search +
        cleanURL.hash

    );


    /* Display Verification Screen */

    showSantaVerificationScreen();


    return true;

}

/* ==========================================
   Verification Screen
========================================== */

function showSantaVerificationScreen(){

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
                ✉️
            </div>

            <p class="santa-section-label">
                EMAIL VERIFICATION
            </p>

            <h2>
                Ready to Lock In?
            </h2>

            <p>
                Confirm your email address to
                officially join the LTFI Secret
                Santa exchange.
            </p>

            <button
                type="button"
                class="santa-submit"
                id="santa-verify-button"
            >
                Verify My Registration
            </button>

            <div
                id="santa-form-message"
                class="santa-form-message"
                role="status"
            ></div>

            <p class="santa-muted">
                You're just one click away!
            </p>

        </div>

    `;


    const button =
        document.getElementById(
            "santa-verify-button"
        );


    button.addEventListener(

        "click",

        submitSantaVerification

    );


    /* Validate Token Format */

    if(
        !santaVerificationToken ||
        !/^[a-f0-9-]{72}$/i.test(
            santaVerificationToken
        )
    ){

        button.disabled = true;

        showSantaMessage(

            "This verification link is invalid. Please check your original email.",

            "error"

        );

    }

}

/* ==========================================
   Submit Email Verification
========================================== */

async function submitSantaVerification(){

    if(
        santaVerifying ||
        !santaVerificationToken
    ){

        return;

    }


    const button =
        document.getElementById(
            "santa-verify-button"
        );


    santaVerifying = true;

    button.disabled = true;

    button.textContent =
        "Verifying Registration...";


    showSantaMessage(

        "Confirming your registration...",

        "loading"

    );


    try{

        const result =
            await santaAPIRequest({

                action:"verify",

                token:santaVerificationToken

            });


        if(!result.success){

            showSantaMessage(

                result.message ||
                "Unable to verify registration.",

                "error"

            );

            return;

        }


        /* Verification Successful */

        santaVerificationToken = null;

        santaRegistrationComplete = true;


        showSantaVerifiedSuccess();


        /* Refresh Participant Count */

        loadSantaStatus();

    }

    catch(error){

        console.error(
            "Secret Santa verification error:",
            error
        );


        showSantaMessage(

            "We couldn't confirm your verification. Please try again or contact the organizer if the link has already been used.",

            "error"

        );

    }

    finally{

        santaVerifying = false;


        if(document.contains(button)){

            button.disabled = false;

            button.textContent =
                "Verify My Registration";

        }

    }

}

/* ==========================================
   Verified Registration Success
========================================== */

function showSantaVerifiedSuccess(){

    const container =
        document.getElementById(
            "santa-registration"
        );


    container.innerHTML = `

        <div class="santa-success">

            <div class="
                santa-success-icon
                santa-verified-icon
            ">
                ✓
            </div>

            <p class="santa-section-label">
                REGISTRATION CONFIRMED
            </p>

            <h2>
                You're Locked In!
            </h2>

            <p>
                You're officially participating
                in the LTFI Secret Santa exchange!
            </p>


            <div class="santa-date-card">

                <p>
                    SECRET SANTA DRAW
                </p>

                <strong>
                    JAN 1
                </strong>

                <span>
                    2027 · Midnight EST
                </span>

            </div>


            <div class="santa-success-steps">

                <h3>What's Next?</h3>

                <div class="santa-step">

                    <span>1</span>

                    <p>
                        Wait for the January 1st draw.
                    </p>

                </div>

                <div class="santa-step">

                    <span>2</span>

                    <p>
                        Check your email for your
                        Secret Santa assignment.
                    </p>

                </div>

                <div class="santa-step">

                    <span>3</span>

                    <p>
                        Find the perfect gift for
                        your assigned recipient.
                    </p>

                </div>

                <div class="santa-step">

                    <span>4</span>

                    <p>
                        Mail your gift before
                        January 22 at 12 AM EST.
                    </p>

                </div>

            </div>


            <p class="santa-muted">

                Remember to keep your assigned
                recipient a secret!

            </p>


            <div class="santa-success-footer">

                🎄 Happy Holidays! 🎄

            </div>

        </div>

    `;

}

/* ==========================================
   Detect Shipping Confirmation Link
========================================== */

function initializeSantaShipping(){

    const params = new URLSearchParams(

        window.location.hash.substring(1)

    );


    if(!params.has("ship")){

        return false;

    }


    santaShippingToken =
        params.get("ship");


    /* Remove Token From Address Bar */

    const cleanURL =
        new URL(window.location.href);


    cleanURL.hash = "";


    window.history.replaceState(

        {},

        "",

        cleanURL.pathname +
        cleanURL.search

    );


    /* Display Shipping Confirmation Screen */

    showSantaShippingScreen();


    return true;

}

/* ==========================================
   Shipping Confirmation Screen
========================================== */

function showSantaShippingScreen(){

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
                📦
            </div>

            <p class="santa-section-label">
                GIFT SHIPPING CONFIRMATION
            </p>

            <h2>
                Have You Shipped Your Gift?
            </h2>

            <p>
                Let us know when your Secret Santa
                gift is officially on its way!
            </p>


            <form id="santa-shipping-form">

                <div class="santa-shipping-field">

                    <label for="santa-shipping-carrier">
                        Shipping Carrier
                        <span>(Optional)</span>
                    </label>

                    <input
                        type="text"
                        id="santa-shipping-carrier"
                        name="carrier"
                        placeholder="USPS, UPS, FedEx, etc."
                        maxlength="100"
                    >

                </div>


                <div class="santa-shipping-field">

                    <label for="santa-tracking-number">
                        Tracking Number
                        <span>(Optional)</span>
                    </label>

                    <input
                        type="text"
                        id="santa-tracking-number"
                        name="trackingNumber"
                        placeholder="Enter your tracking number"
                        maxlength="200"
                    >

                </div>


                <button
                    type="submit"
                    class="santa-submit"
                    id="santa-shipping-button"
                >
                    🎁 My Gift Has Shipped!
                </button>


                <div
                    id="santa-form-message"
                    class="santa-form-message"
                    role="status"
                ></div>

            </form>


            <p class="santa-muted">
                Your shipping confirmation is private.
                Your identity will remain a secret.
            </p>


            <div class="santa-success-footer">
                🎄 Happy Holidays! 🎄
            </div>

        </div>

    `;


    const form =
        document.getElementById(
            "santa-shipping-form"
        );


    form.addEventListener(

        "submit",

        submitSantaShipping

    );


    /* Validate Shipping Token */

    if(
        !santaShippingToken ||
        !/^[a-f0-9-]{72}$/i.test(
            santaShippingToken
        )
    ){

        document.getElementById(
            "santa-shipping-button"
        ).disabled = true;


        showSantaMessage(

            "This shipping confirmation link is invalid. Please check your original email.",

            "error"

        );

    }

}

/* ==========================================
   Submit Shipping Confirmation
========================================== */

async function submitSantaShipping(event){

    event.preventDefault();


    if(
        santaShipping ||
        !santaShippingToken ||
        !/^[a-f0-9-]{72}$/i.test(
            santaShippingToken
        )
    ){

        return;

    }


    const form =
        document.getElementById(
            "santa-shipping-form"
        );


    const button =
        document.getElementById(
            "santa-shipping-button"
        );


    const formData =
        new FormData(form);


    const data = {

        action:"ship",

        token:santaShippingToken,

        carrier:
            String(
                formData.get("carrier") || ""
            ).trim(),

        trackingNumber:
            String(
                formData.get("trackingNumber") || ""
            ).trim()

    };


    /* Begin Submission */

    santaShipping = true;

    button.disabled = true;

    button.textContent =
        "Confirming Shipping...";


    showSantaMessage(

        "Saving your shipping confirmation...",

        "loading"

    );


    try{

        const result =
            await santaAPIRequest(data);


        if(!result.success){

            showSantaMessage(

                result.message ||
                "Unable to confirm shipping.",

                "error"

            );

            return;

        }


        /* Shipping Confirmed */

        santaShippingToken = null;


        showSantaShippingSuccess(

            result.alreadyShipped === true

        );

    }

    catch(error){

        console.error(
            "Secret Santa shipping error:",
            error
        );


        showSantaMessage(

            "We couldn't confirm your shipping status. Please try again.",

            "error"

        );

    }

    finally{

        santaShipping = false;


        if(document.contains(button)){

            button.disabled = false;

            button.textContent =
                "🎁 My Gift Has Shipped!";

        }

    }

}

/* ==========================================
   Shipping Confirmation Success
========================================== */

function showSantaShippingSuccess(alreadyShipped){

    const container =
        document.getElementById(
            "santa-registration"
        );


    container.innerHTML = `

        <div class="santa-success">

            <div class="
                santa-success-icon
                santa-verified-icon
            ">
                ✓
            </div>


            <p class="santa-section-label">
                SHIPPING CONFIRMED
            </p>


            <h2>

                ${alreadyShipped

                    ? "You're Already All Set!"

                    : "Your Gift Is On Its Way!"

                }

            </h2>


            <p>

                ${alreadyShipped

                    ? "Your gift has already been marked as shipped. There's nothing else you need to do."

                    : "Your Secret Santa gift has officially been marked as shipped!"

                }

            </p>


            <div class="santa-success-steps">

                <h3>What's Next?</h3>


                <div class="santa-step">

                    <span>✓</span>

                    <p>
                        Your shipping confirmation
                        has been recorded.
                    </p>

                </div>


                <div class="santa-step">

                    <span>✓</span>

                    <p>
                        You won't receive any more
                        automatic shipping reminders.
                    </p>

                </div>


                <div class="santa-step">

                    <span>🎁</span>

                    <p>
                        Wait for your own Secret Santa
                        surprise to arrive!
                    </p>

                </div>

            </div>


            <p class="santa-muted">

                Thank you for participating in the
                LTFI Secret Santa gift exchange!

            </p>


            <div class="santa-success-footer">

                🎄 Happy Holidays! 🎄

            </div>

        </div>

    `;

}
