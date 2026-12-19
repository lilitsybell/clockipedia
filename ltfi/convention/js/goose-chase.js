/* ==========================================
   Goose Chase Configuration
========================================== */

const GOOSE_API =
    "https://script.google.com/macros/s/AKfycbz7Ysl61jpkw-_zHUrJtKEqksZnaVjptqOzqjFkBeVoPd7jXe4fdDJbWSm3992NY3mrew/exec";

const GOOSE_REFRESH_INTERVAL = 30000;
const GOOSE_PLAYER_AVATARS = {

    "bell": "/ltfi/convention/images/avatars/bell.png",

    "corey": "/ltfi/convention/images/avatars/corey.png",

    "amon": "/ltfi/convention/images/avatars/amon.png"

};
let gooseLoading = false;


/* ==========================================
   Load Goose Statistics
========================================== */

async function loadGooseStatistics() {

    if (gooseLoading) return;

    gooseLoading = true;

    try {

        const response = await fetch(
            GOOSE_API,
            {
                cache: "no-store"
            }
        );

        if (!response.ok) {
            throw new Error("Unable to load statistics.");
        }

        const data = await response.json();

        if (!data.success) {
            throw new Error(
                data.error || "Invalid API response."
            );
        }

        updateGooseStatistics(data);

    } catch (error) {

        console.error(
            "Goose Chase:",
            error
        );

        document.getElementById(
            "goose-update-status"
        ).textContent =
            "Unable to refresh statistics. Retrying shortly.";

    } finally {

        gooseLoading = false;

    }

}


/* ==========================================
   Update Summary Cards
========================================== */

function updateGooseStatistics(data) {

    const leaderLabel =
        document.getElementById("goose-leader-label");

    const leaderName =
        document.getElementById("goose-leader-name");

    const leaderCount =
        document.getElementById("goose-leader-count");

    const remainingNumber =
        document.getElementById("goose-remaining-number");


    /* Remaining Geese */

    remainingNumber.textContent =
        data.remaining;


    /* No Current Leader */

    if (!data.leaders.length) {

        leaderLabel.textContent =
            "Current Leader";

        leaderName.textContent =
            "Nobody Yet!";

        leaderCount.textContent =
            "0 geese found";

    }


    /* Single Current Leader */

    else if (data.leaders.length === 1) {

        const leader = data.leaders[0];

        leaderLabel.textContent =
            "Current Leader";

        leaderName.textContent =
            leader.name;

        leaderCount.textContent =
            formatGooseCount(leader.count) +
            " found";

    }


    /* Tied Current Leaders */

    else {

        leaderLabel.textContent =
            "Tied for First";

        leaderName.textContent =
            data.leaders
                .map(player => player.name)
                .join(", ");

        leaderCount.textContent =
            formatGooseCount(
                data.leaders[0].count
            ) + " each";

    }


/* Update Other Sections */

updateGooseHeroDots(data);

updateGooseLeaderAvatars(data.leaders);

updateGooseProgress(data);

updateGooseLeaderboard(data.leaderboard);

updateGooseTimestamp(data.lastUpdated);

}
/* ==========================================
   Leader Profile Pictures
========================================== */

function updateGooseLeaderAvatars(leaders) {

    const container =
        document.getElementById(
            "goose-leader-avatars"
        );

    container.replaceChildren();


    /* No Current Leader */

    if (!leaders.length) {

        container.appendChild(
            createGooseAvatarPlaceholder()
        );

        return;

    }


    /* Display Current Leaders */

    leaders.forEach(player => {

        const playerKey =
            player.name.trim().toLowerCase();

        const imagePath =
            GOOSE_PLAYER_AVATARS[playerKey];


        /* Missing Profile Picture */

        if (!imagePath) {

            container.appendChild(
                createGooseAvatarPlaceholder(
                    player.name
                )
            );

            return;

        }


        /* Profile Picture */

        const avatar =
            document.createElement("div");

        avatar.className =
            "goose-leader-avatar";

        avatar.title =
            player.name;

        const image =
            document.createElement("img");

        image.alt =
            `${player.name}'s profile picture`;

        image.addEventListener(
            "error",
            () => {

                avatar.replaceWith(
                    createGooseAvatarPlaceholder(
                        player.name
                    )
                );

            },
            { once: true }
        );

        image.src =
            imagePath;

        avatar.appendChild(image);

        container.appendChild(avatar);

    });

}


/* ==========================================
   Profile Picture Placeholder
========================================== */

function createGooseAvatarPlaceholder(name = "") {

    const placeholder =
        document.createElement("div");

    placeholder.className =
        "goose-avatar-placeholder";

    placeholder.title =
        name || "No current leader";

    placeholder.setAttribute(
        "role",
        "img"
    );

    placeholder.setAttribute(
        "aria-label",
        name
            ? `${name}'s profile picture placeholder`
            : "No current leader"
    );

    placeholder.innerHTML = `
        <svg viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true">

            <circle cx="12" cy="8" r="4"/>

            <path d="M4 21v-2a8 8 0 0 1 16 0v2"/>

        </svg>
    `;

    return placeholder;

}
/* ==========================================
   Hero Progress Dots
========================================== */

function updateGooseHeroDots(data) {

    const container =
        document.getElementById("goose-hero-dots");

    container.replaceChildren();

    for (let i = 0; i < data.total; i++) {

        const dot =
            document.createElement("span");

        dot.className = "goose-hero-dot";

        if (i < data.found) {

            dot.classList.add("found");

        }

        container.appendChild(dot);

    }

}

/* ==========================================
   Hunt Progress
========================================== */

function updateGooseProgress(data) {

    const progressText =
        document.getElementById(
            "goose-progress-text"
        );

    const progressFill =
        document.getElementById(
            "goose-progress-fill"
        );

    const progressTrack =
        document.getElementById(
            "goose-progress-track"
        );

    const discoveredText =
        document.getElementById(
            "goose-discovered-text"
        );

    const progressPercentage =
        document.getElementById(
            "goose-progress-percentage"
        );

    const percentage =
        data.total > 0
            ? data.found / data.total * 100
            : 0;

    progressText.textContent =
        `${data.found} / ${data.total} geese found`;

    progressFill.style.width =
        `${percentage}%`;

    progressTrack.setAttribute(
        "aria-valuenow",
        data.found
    );

    progressTrack.setAttribute(
        "aria-valuemax",
        data.total
    );

    discoveredText.textContent =
        `${formatGooseCount(data.found)} discovered`;

    progressPercentage.textContent =
        `${Math.round(percentage)}% complete`;

}


/* ==========================================
   Leaderboard
========================================== */

function updateGooseLeaderboard(players) {

    const container =
        document.getElementById(
            "goose-leaderboard-list"
        );

    container.replaceChildren();


    /* Empty Leaderboard */

    if (!players.length) {

        container.innerHTML = `
            <div class="goose-empty-state">

                <div class="goose-empty-icon"
                    aria-hidden="true">
                    🪿
                </div>

                <h3>No geese found yet!</h3>

                <p>
                    The geese are still at large.
                </p>

            </div>
        `;

        return;

    }


    /* Highest Player Score */

    const highestScore = Math.max(
        ...players.map(player => player.count)
    );


    /* Build Player Rankings */

    players.forEach(player => {

        const row =
            document.createElement("div");

        row.className =
            "goose-ranking-row";


        /* Highlight First Place */

        if (player.rank === 1) {

            row.classList.add("first-place");

        }


        /* Ranking Position */

        const position =
            document.createElement("div");

        position.className =
            "goose-ranking-position";

        position.textContent =
            String(player.rank).padStart(2, "0");

        position.setAttribute(
            "aria-label",
            `Rank ${player.rank}`
        );


        /* Player Name */

        const name =
            document.createElement("div");

        name.className =
            "goose-ranking-name";

        name.textContent =
            player.name;


        /* Goose Count */

        const count =
            document.createElement("div");

        count.className =
            "goose-ranking-count";

        count.textContent =
            formatGooseCount(player.count);


        /* Comparison Bar */

        const bar =
            document.createElement("div");

        bar.className =
            "goose-ranking-bar";

        bar.setAttribute(
            "aria-hidden",
            "true"
        );

        const barFill =
            document.createElement("div");

        barFill.className =
            "goose-ranking-bar-fill";

        const percentage =
            highestScore > 0
                ? player.count / highestScore * 100
                : 0;

        barFill.style.width =
            `${percentage}%`;

        bar.appendChild(barFill);


        /* Assemble Row */

        row.append(
            position,
            name,
            count,
            bar
        );

        container.appendChild(row);

    });

}





/* ==========================================
   Goose Count Formatting
========================================== */

function formatGooseCount(count) {

    return count === 1
        ? "1 goose"
        : `${count} geese`;

}


/* ==========================================
   Last Updated
========================================== */

function updateGooseTimestamp(timestamp) {

    const date = new Date(timestamp);

    const formattedTime =
        date.toLocaleTimeString(
            "en-US",
            {
                hour: "numeric",
                minute: "2-digit",
                second: "2-digit"
            }
        );

    document.getElementById(
        "goose-update-status"
    ).textContent =
        `Last refreshed at ${formattedTime} · Automatically refreshes every 30 seconds`;

}


/* ==========================================
   Initialize Goose Chase
========================================== */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        loadGooseStatistics();

        setInterval(
            loadGooseStatistics,
            GOOSE_REFRESH_INTERVAL
        );
    }
);
