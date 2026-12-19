/* ==========================================
   Master Navigation Configuration
========================================== */

const LTFI_NAVIGATION = [

    {
        name: "Home",
        url: "/ltfi/"
    },

    {
        name: "Calendar",
        url: "/ltfi/calendar/"
    },

    {
        name: "Scripts",
        url: "/ltfi/scripts/"
    },

    {
        name: "Convention",
        url: "/ltfi/convention/"
    }

];


const CONVENTION_NAVIGATION = [

    {
        name: "Home",
        url: "/ltfi/convention/"
    },

    {
        name: "Tickets",
        url: "/ltfi/convention/tickets.html"
    },

    {
        name: "Rooms",
        url: "/ltfi/convention/rooms.html"
    },

    {
        name: "Map",
        url: "/ltfi/convention/map.html"
    },

    {
        name: "Goose Chase",
        url: "/ltfi/convention/goose-chase.html"
    }

];


/* ==========================================
   Normalize Page URLs
========================================== */

function normalizeNavigationPath(path) {

    return path
        .replace(/\/index\.html$/, "/")
        .replace(/\/$/, "");

}


/* ==========================================
   Determine Active Navigation Link
========================================== */

function isNavigationActive(url, mainNav = false) {

    const currentPath =
        normalizeNavigationPath(
            window.location.pathname
        );

    const targetPath =
        normalizeNavigationPath(url);


    /* Exact Page Match */

    if (currentPath === targetPath) {

        return true;

    }


    /* Highlight Main Navigation Sections */

    if (mainNav && targetPath !== "/ltfi") {

        return currentPath.startsWith(
            targetPath + "/"
        );

    }

    return false;

}


/* ==========================================
   Generate Navigation Links
========================================== */

function buildNavigationLinks(links, mainNav = false) {

    return links.map(link => {

        const active =
            isNavigationActive(
                link.url,
                mainNav
            );

        const exactMatch =
            isNavigationActive(link.url);

        return `
            <a href="${link.url}"
                ${active ? 'class="active"' : ""}
                ${exactMatch ? 'aria-current="page"' : ""}>
                ${link.name}
            </a>
        `;

    }).join("");

}


/* ==========================================
   Main LTFI Navigation
========================================== */

function buildLTFINavigation() {

    return `
        <header class="ltfi-header">

            <nav class="ltfi-nav">

                <a class="ltfi-logo"
                    href="/ltfi/">

                    LOCK THE FUCK IN

                </a>

                <div class="ltfi-nav-links">

                    ${buildNavigationLinks(
                        LTFI_NAVIGATION,
                        true
                    )}

                </div>

            </nav>

        </header>
    `;

}


/* ==========================================
   Convention Subnavigation
========================================== */

function buildConventionNavigation() {

    return `
        <nav class="convention-subnav">

            <div class="convention-subnav-inner">

                <a class="convention-subnav-brand"
                    href="/ltfi/convention/">

                    SEATTLE 2027

                </a>

                <div class="convention-subnav-links">

                    ${buildNavigationLinks(
                        CONVENTION_NAVIGATION
                    )}

                </div>

            </div>

        </nav>
    `;

}


/* ==========================================
   Initialize Navigation
========================================== */

function initializeLTFINavigation() {

    const container =
        document.getElementById("ltfi-navigation");

    if (!container) return;

    const currentPath =
        normalizeNavigationPath(
            window.location.pathname
        );

    const isConventionPage =
        currentPath === "/ltfi/convention" ||
        currentPath.startsWith("/ltfi/convention/");


    container.innerHTML =
        buildLTFINavigation() +

        (
            isConventionPage
                ? buildConventionNavigation()
                : ""
        );

}

initializeLTFINavigation();
