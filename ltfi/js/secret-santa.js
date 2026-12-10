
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

/* ==========================================
   Initialize Page
========================================== */

document.addEventListener("DOMContentLoaded",()=>{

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
            "REGISTRATION OPEN";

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


    }

    catch(error){

        console.error(
            "Secret Santa status error:",
            error
        );

        participantCount.textContent = "—";

        santaServerRegistrationOpen = false;

    }

}
