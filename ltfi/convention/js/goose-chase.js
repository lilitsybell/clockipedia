/* ==========================================
   Goose Chase Configuration
========================================== */

const GOOSE_API =
    "https://script.google.com/macros/s/AKfycbz7Ysl61jpkw-_zHUrJtKEqksZnaVjptqOzqjFkBeVoPd7jXe4fdDJbWSm3992NY3mrew/exec";

const GOOSE_REFRESH_INTERVAL = 30000;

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

    updateGooseProgress(data);

    updateGooseLeaderboard(data.leaderboard);

    updateGooseTimestamp(data.lastUpdated);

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

    const percentage =
        data.found / data.total * 100;

    progressText.textContent =
        `${data.found} / ${data.total} geese found`;

    progressFill.style.width =
        `${percentage}%`;

    progressTrack.setAttribute(
        "aria-valuenow",
        data.found
    );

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
            getGooseRankIcon(player.rank);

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
            `${player.count} 🪿`;

        count.setAttribute(
            "aria-label",
            formatGooseCount(player.count)
        );


        /* Assemble Row */

        row.append(
            position,
            name,
            count
        );

        container.appendChild(row);

    });

}


/* ==========================================
   Ranking Icons
========================================== */

function getGooseRankIcon(rank) {

    switch (rank) {

        case 1:
            return "🥇";

        case 2:
            return "🥈";

        case 3:
            return "🥉";

        default:
            return `#${rank}`;

    }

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
