(() => {
  const AREA_BOUNDS = {
    World: [-168, -56, -170.5, 78],
    Africa: [-26, -36, 60, 38],
    Asia: [25, -12, 148, 56],
    Europe: [-25, 34, 46, 72],
    "North America": [-168, 7, -50, 74],
    "South America": [-84, -57, -33, 14],
    Oceania: [110, -49, -170.5, 16],
  };

  const ALIASES = {
    "united states of america": ["usa", "us", "u s a", "u s", "united states", "america"],
    "united kingdom": ["uk", "u k", "great britain", "britain"],
    russia: ["russian federation"],
    "dem rep congo": [
      "drc",
      "dr congo",
      "democratic republic of the congo",
      "democratic republic of congo",
      "congo kinshasa",
    ],
    congo: ["republic of the congo", "republic of congo", "congo brazzaville"],
    "cote d ivoire": ["ivory coast", "cote divoire"],
    czechia: ["czech republic"],
    turkey: ["turkiye"],
    "south korea": ["republic of korea", "korea south"],
    "north korea": ["democratic peoples republic of korea", "dem rep korea", "dprk"],
    "united arab emirates": ["uae", "u a e"],
    "central african rep": ["car", "central african republic"],
    "bosnia and herz": ["bosnia", "bosnia and herzegovina", "bosnia herzegovina"],
    "dominican rep": ["dominican republic"],
    "eq guinea": ["equatorial guinea"],
    "s sudan": ["south sudan"],
    "w sahara": ["western sahara"],
    "solomon is": ["solomon islands"],
    "falkland is": ["falkland islands", "falklands", "malvinas", "islas malvinas"],
    eswatini: ["swaziland", "kingdom of eswatini"],
    "timor leste": ["east timor"],
    myanmar: ["burma"],
    "north macedonia": ["macedonia"],
    vietnam: ["viet nam"],
    laos: ["lao pdr", "lao peoples democratic republic"],
    iran: ["islamic republic of iran"],
    syria: ["syrian arab republic"],
    tanzania: ["united republic of tanzania"],
    moldova: ["republic of moldova"],
    brunei: ["brunei darussalam"],
    bahamas: ["the bahamas"],
    gambia: ["the gambia"],
    netherlands: ["the netherlands", "holland"],
    "n cyprus": ["northern cyprus", "north cyprus"],
    taiwan: ["republic of china"],
    "new zealand": ["nz"],
    "papua new guinea": ["png"],
    "trinidad and tobago": ["trinidad"],
    "sri lanka": ["ceylon"],
    "cabo verde": ["cape verde", "republic of cape verde"],
    "sao tome and principe": ["sao tome", "st tome and principe"],
    vatican: ["vatican city", "holy see", "vatican city state"],
    "antigua and barb": ["antigua and barbuda", "antigua"],
    "st kitts and nevis": ["saint kitts and nevis", "st kitts", "saint kitts"],
    "saint lucia": ["st lucia"],
    "st vin and gren": ["saint vincent and the grenadines", "st vincent", "saint vincent"],
    "marshall is": ["marshall islands", "marshalls"],
    micronesia: ["federated states of micronesia", "fsm"],
  };

  const EXCLUDED_CONTINENTS = new Set(["Antarctica", "Seven seas (open ocean)"]);

  const mapStage = document.querySelector(".map-stage");
  const svg = d3.select("#world-map");
  const mapContainer = document.getElementById("map-container");
  const tooltipEl = document.getElementById("map-tooltip");
  const areaButtons = Array.from(document.querySelectorAll(".area-btn"));
  const solvedCountEl = document.getElementById("solved-count");
  const totalCountEl = document.getElementById("total-count");
  const promptTextEl = document.getElementById("prompt-text");
  const promptHintEl = document.querySelector(".prompt-hint");
  const guessDock = document.querySelector(".guess-dock");
  const guessHeader = document.querySelector(".guess-header");
  const guessForm = document.getElementById("guess-form");
  const countryInput = document.getElementById("country-input");
  const checkBtn = document.getElementById("check-btn");
  const hintBtn = document.getElementById("hint-btn");
  const solutionBtn = document.getElementById("solution-btn");
  const skipBtn = document.getElementById("skip-btn");
  const locatePanel = document.getElementById("locate-panel");
  const locateChipButtons = Array.from(document.querySelectorAll(".locate-chip"));
  const missedCountEl = document.getElementById("missed-count");
  const locateTargetNameEl = document.getElementById("locate-target-name");
  const locateHintBtn = document.getElementById("locate-hint-btn");
  const locateSolutionBtn = document.getElementById("locate-solution-btn");
  const locateNextBtn = document.getElementById("locate-next-btn");
  const upscCard = document.getElementById("upsc-card");
  const upscEventView = document.getElementById("upsc-event-view");
  const upscYearPill = document.getElementById("upsc-year-pill");
  const upscEraBadge = document.getElementById("upsc-era-badge");
  const upscEventTitle = document.getElementById("upsc-event-title");
  const upscEventPlace = document.getElementById("upsc-event-place");
  const upscRulerEl = document.getElementById("upsc-ruler");
  const upscLeadersEl = document.getElementById("upsc-leaders");
  const upscPointsEl = document.getElementById("upsc-points");
  const upscQuizView = document.getElementById("upsc-quiz-view");
  const upscQuizTypeEl = document.getElementById("upsc-quiz-type");
  const upscQuizScoreEl = document.getElementById("upsc-quiz-score");
  const upscQuizQuestionEl = document.getElementById("upsc-quiz-question");
  const upscQuizOptionsEl = document.getElementById("upsc-quiz-options");
  const upscQuizCheckBtn = document.getElementById("upsc-quiz-check");
  const upscQuizNextBtn = document.getElementById("upsc-quiz-next");
  const upscQuizFeedbackEl = document.getElementById("upsc-quiz-feedback");
  const upscPanel = document.getElementById("upsc-panel");
  const upscModeButtons = Array.from(document.querySelectorAll(".upsc-mode-btn"));
  const upscEraButtons = Array.from(document.querySelectorAll("#upsc-eras .locate-chip"));
  const upscTimelineControls = document.getElementById("upsc-timeline-controls");
  const upscPrevBtn = document.getElementById("upsc-prev");
  const upscPlayBtn = document.getElementById("upsc-play");
  const upscNextBtn = document.getElementById("upsc-next");
  const upscSpeedBtn = document.getElementById("upsc-speed");
  const upscScrubber = document.getElementById("upsc-scrubber");
  const upscTicksEl = document.getElementById("upsc-ticks");
  const upscYearBadge = document.getElementById("upsc-year-badge");
  const upscQuizBar = document.getElementById("upsc-quiz-bar");
  const upscQuizFilterButtons = Array.from(document.querySelectorAll("[data-quiz-filter]"));
  const atlasPanel = document.getElementById("atlas-panel");
  const atlasChipButtons = Array.from(document.querySelectorAll(".atlas-chip"));
  const atlasLandmarksToggleBtn = document.getElementById("atlas-landmarks-toggle");
  const atlasLabelsToggleBtn = document.getElementById("atlas-labels-toggle");
  const atlasSearchInput = document.getElementById("atlas-search");
  const atlasSelectedPill = document.getElementById("atlas-selected-pill");
  const atlasSuggestionsEl = document.getElementById("atlas-suggestions");
  const atlasInfoCard = document.getElementById("atlas-info-card");
  const atlasCardClose = document.getElementById("atlas-card-close");
  const atlasCardSubregion = document.getElementById("atlas-card-subregion");
  const atlasCardIso = document.getElementById("atlas-card-iso");
  const atlasCardName = document.getElementById("atlas-card-name");
  const atlasCardOfficial = document.getElementById("atlas-card-official");
  const atlasCardGov = document.getElementById("atlas-card-gov");
  const atlasCardLeader = document.getElementById("atlas-card-leader");
  const atlasCardPosition = document.getElementById("atlas-card-position");
  const atlasCardSecondaryWrap = document.getElementById("atlas-card-secondary-wrap");
  const atlasCardSecondaryVal = document.getElementById("atlas-card-secondary-val");
  const atlasCardCapital = document.getElementById("atlas-card-capital");
  const atlasCardPop = document.getElementById("atlas-card-pop");
  const atlasCardArea = document.getElementById("atlas-card-area");
  const atlasCardDemonym = document.getElementById("atlas-card-demonym");
  const atlasCardLangs = document.getElementById("atlas-card-langs");
  const atlasCardCurrency = document.getElementById("atlas-card-currency");
  const atlasCardBorders = document.getElementById("atlas-card-borders");
  const atlasCardZoom = document.getElementById("atlas-card-zoom");
  const atlasCardClear = document.getElementById("atlas-card-clear");
  const statesCanvas = document.getElementById("states-canvas");
  const statesPanel = document.getElementById("states-panel");
  const statesCountrySelect = document.getElementById("states-country-select");
  const statesAllBtn = document.getElementById("states-all-btn");
  const statesLabelsToggleBtn = document.getElementById("states-labels-toggle");
  const statesSearchInput = document.getElementById("states-search");
  const statesSelectedPill = document.getElementById("states-selected-pill");
  const statesSuggestionsEl = document.getElementById("states-suggestions");
  const stateInfoCard = document.getElementById("state-info-card");
  const stateCardClose = document.getElementById("state-card-close");
  const stateCardType = document.getElementById("state-card-type");
  const stateCardCode = document.getElementById("state-card-code");
  const stateCardName = document.getElementById("state-card-name");
  const stateCardCountry = document.getElementById("state-card-country");
  const stateCardCount = document.getElementById("state-card-count");
  const stateCardArea = document.getElementById("state-card-area");
  const stateSiblingsHeading = document.getElementById("state-siblings-heading");
  const stateSiblingsList = document.getElementById("state-siblings-list");
  const stateCardZoom = document.getElementById("state-card-zoom");
  const stateCardWorld = document.getElementById("state-card-world");
  const resetBtn = document.getElementById("reset-btn");
  const accountBtn = document.getElementById("account-btn");
  const accountModal = document.getElementById("account-modal");
  const accountCloseBtn = document.getElementById("account-close-btn");
  const authView = document.getElementById("auth-view");
  const authTabButtons = Array.from(document.querySelectorAll(".auth-tab"));
  const authForm = document.getElementById("auth-form");
  const authUsernameInput = document.getElementById("auth-username");
  const authAvailabilityEl = document.getElementById("auth-availability");
  const authPasswordInput = document.getElementById("auth-password");
  const authMessageEl = document.getElementById("auth-message");
  const authSubmitBtn = document.getElementById("auth-submit-btn");
  const authBootstrapWrap = document.getElementById("auth-bootstrap-wrap");
  const authBootstrapBtn = document.getElementById("auth-bootstrap-btn");
  const profileView = document.getElementById("profile-view");
  const profileAvatarEl = document.getElementById("profile-avatar");
  const profileUsernameEl = document.getElementById("profile-username");
  const profileStatsEl = document.getElementById("profile-stats");
  const openAdminDeckBtn = document.getElementById("open-admin-deck-btn");
  const signoutBtn = document.getElementById("signout-btn");
  const adminBroadcastBanner = document.getElementById("admin-broadcast-banner");
  const adminBroadcastText = document.getElementById("admin-broadcast-text");
  const adminBroadcastDismiss = document.getElementById("admin-broadcast-dismiss");
  const adminConsole = document.getElementById("admin-console");
  const adminCloseBtn = document.getElementById("admin-close-btn");
  const adminReturnBtn = document.getElementById("admin-return-btn");
  const adminSignoutBtn = document.getElementById("admin-signout-btn");
  const adminNavButtons = Array.from(document.querySelectorAll(".admin-nav-btn"));
  const adminPanels = Array.from(document.querySelectorAll(".admin-panel"));
  const adminIdentitySub = document.getElementById("admin-identity-sub");
  const adminPanelHeading = document.getElementById("admin-panel-heading");
  const adminPanelSub = document.getElementById("admin-panel-sub");
  const adminStatusToast = document.getElementById("admin-status-toast");
  const adminUsersCountBadge = document.getElementById("admin-users-count-badge");
  const adminAuditCountBadge = document.getElementById("admin-audit-count-badge");
  const adminKpiUsers = document.getElementById("admin-kpi-users");
  const adminKpiUsersSub = document.getElementById("admin-kpi-users-sub");
  const adminKpiMastery = document.getElementById("admin-kpi-mastery");
  const adminKpiMasterySub = document.getElementById("admin-kpi-mastery-sub");
  const adminKpiHotspot = document.getElementById("admin-kpi-hotspot");
  const adminKpiHotspotSub = document.getElementById("admin-kpi-hotspot-sub");
  const adminKpiCustom = document.getElementById("admin-kpi-custom");
  const adminKpiCustomSub = document.getElementById("admin-kpi-custom-sub");
  const adminRegionBars = document.getElementById("admin-region-bars");
  const adminMissedList = document.getElementById("admin-missed-list");
  const adminLaunchMissedDrill = document.getElementById("admin-launch-missed-drill");
  const adminCreateUserForm = document.getElementById("admin-create-user-form");
  const adminNewUsernameInput = document.getElementById("admin-new-username");
  const adminNewPasswordInput = document.getElementById("admin-new-password");
  const adminNewRoleSelect = document.getElementById("admin-new-role");
  const adminCreateMsg = document.getElementById("admin-create-msg");
  const adminUserSearchInput = document.getElementById("admin-user-search");
  const adminUserFilterButtons = Array.from(document.querySelectorAll("[data-user-filter]"));
  const adminUsersList = document.getElementById("admin-users-list");
  const adminBroadcastInput = document.getElementById("admin-broadcast-input");
  const adminBroadcastSaveBtn = document.getElementById("admin-broadcast-save");
  const adminBroadcastClearBtn = document.getElementById("admin-broadcast-clear");
  const adminFocusCountrySelect = document.getElementById("admin-focus-country-select");
  const adminFocusSaveBtn = document.getElementById("admin-focus-save");
  const adminFocusJumpBtn = document.getElementById("admin-focus-jump");
  const adminUpscForm = document.getElementById("admin-upsc-form");
  const adminUpscYear = document.getElementById("admin-upsc-year");
  const adminUpscEra = document.getElementById("admin-upsc-era");
  const adminUpscTitle = document.getElementById("admin-upsc-title");
  const adminUpscPlace = document.getElementById("admin-upsc-place");
  const adminUpscCityPreset = document.getElementById("admin-upsc-city-preset");
  const adminUpscRuler = document.getElementById("admin-upsc-ruler");
  const adminUpscLeaders = document.getElementById("admin-upsc-leaders");
  const adminUpscPoint = document.getElementById("admin-upsc-point");
  const adminUpscMsg = document.getElementById("admin-upsc-msg");
  const adminCustomUpscList = document.getElementById("admin-custom-upsc-list");
  const adminPassForm = document.getElementById("admin-pass-form");
  const adminPassCurrent = document.getElementById("admin-pass-current");
  const adminPassNew = document.getElementById("admin-pass-new");
  const adminPassConfirm = document.getElementById("admin-pass-confirm");
  const adminPassMsg = document.getElementById("admin-pass-msg");
  const adminExportBtn = document.getElementById("admin-export-btn");
  const adminClearAuditBtn = document.getElementById("admin-clear-audit-btn");
  const adminAuditList = document.getElementById("admin-audit-list");
  const settingsBtn = document.getElementById("settings-btn");
  const settingsMenu = document.getElementById("settings-menu");
  const fontOptionButtons = Array.from(document.querySelectorAll(".font-option"));
  const themeToggleBtn = document.getElementById("theme-toggle");
  const feedbackEl = document.getElementById("feedback");
  const globeSpinBtn = document.getElementById("globe-spin-btn");
  const globeSpeedBar = document.getElementById("globe-speed-bar");
  const globeSpeedSlider = document.getElementById("globe-speed-slider");
  const globeSpeedValue = document.getElementById("globe-speed-value");
  const zoomInBtn = document.getElementById("zoom-in");
  const zoomOutBtn = document.getElementById("zoom-out");
  const zoomTargetBtn = document.getElementById("zoom-target");
  const zoomResetBtn = document.getElementById("zoom-reset");

  let countries = [];
  let quizCountries = [];
  let countryFacts = {};
  let currentArea = "World";
  let locateRegion = "World";
  let locateAwaitNext = false;
  let atlasRegion = "World";
  let atlasShowAllLabels = false;
  let atlasShowLandmarks = false;
  let atlasSelectedId = null;
  let atlasSelectedLandmarkId = null;
  let visibleLandmarkIds = new Set();
  let statesFeatures = [];
  let statesByCountry = new Map();
  let statesLoaded = false;
  let statesLoadingPromise = null;
  let statesCountryFilter = "ALL";
  let statesSelectedId = null;
  let statesShowLabels = true;
  let targetCountryId = null;
  let hintStep = 0;
  let solvedByArea = {};
  let revealedByArea = {};
  let missedNames = new Set();
  let currentUserKey = null;
  let currentUsername = null;
  let authMode = "signin";
  let wrongFlashTimer = null;

  let width = 1000;
  let height = 560;
  let flatZoomK = 1;
  let projection = d3.geoNaturalEarth1().rotate([-11, 0]);
  let pathGenerator = d3.geoPath(projection);
  let zoomBehavior = null;

  const UPSC_SCOPES = {
    eurasia: [-15, -38, 92, 55],
    asia: [62, 0, 108, 38],
    india: [65, 6, 98, 36],
  };
  const UPSC_ERA_NAMES = {
    all: "All (1450–1947)",
    advent: "Advent & Mughals (1450–1757)",
    company: "Company Rule (1757–1857)",
    crown: "Crown & Nationalism (1858–1916)",
    gandhian: "Gandhian Struggle (1917–1947)",
  };
  const upscData = window.UPSC_HISTORY_DATA || { eras: [], events: [] };
  let upscMode = "timeline";
  let upscEra = "all";
  let upscIndex = 0;
  let upscPlaying = false;
  let upscSpeed = 1;
  let upscPlayTimer = null;
  let upscLastScope = null;
  let upscQuizFilter = "mixed";
  let upscQuizRight = 0;
  let upscQuizTotal = 0;
  let upscCurrentQuestion = null;
  let upscOrderSelection = [];
  let upscQuizAnswered = false;
  let upscMapPinStatus = {};

  let globeProjection = d3.geoOrthographic().clipAngle(90);
  let globePathGenerator = d3.geoPath(globeProjection);
  let globeBaseRadius = 240;
  let globeScaleMult = 1;
  let globeRotation = [-20, -18, 0];
  let globeSpinning = true;
  let globeSpinSpeed = 1;
  let globeLastNonZeroSpeed = 1;
  let globeAnimId = null;
  let globeTweenId = null;

  const defs = svg.append("defs");
  const globeGrad = defs
    .append("radialGradient")
    .attr("id", "globe-ocean-grad")
    .attr("cx", "35%")
    .attr("cy", "32%")
    .attr("r", "68%");
  globeGrad.append("stop").attr("offset", "0%").attr("stop-color", "var(--globe-ocean-hi)");
  globeGrad.append("stop").attr("offset", "100%").attr("stop-color", "var(--globe-ocean-lo)");

  const mapLayer = svg.append("g").attr("id", "map-layer");
  const globeSpherePath = mapLayer
    .append("path")
    .attr("class", "globe-sphere")
    .datum({ type: "Sphere" })
    .style("display", "none");
  const graticulePath = mapLayer.append("path").attr("class", "graticule");
  const countriesGroup = mapLayer.append("g").attr("id", "countries-layer");
  const historyLayer = mapLayer.append("g").attr("id", "history-layer").style("display", "none");
  const atlasLayer = mapLayer.append("g").attr("id", "atlas-layer").style("display", "none");

  function normalizeName(raw) {
    if (!raw) return "";
    return raw
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/&/g, " and ")
      .replace(/[.'’`",\-()/]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function stripLeadingThe(name) {
    return name.startsWith("the ") ? name.slice(4) : name;
  }

  function buildAcceptedNames(props) {
    const candidates = [props.NAME, props.ADMIN, props.NAME_LONG, props.DISPLAY_NAME];
    const accepted = new Set();

    for (const raw of candidates) {
      const norm = normalizeName(raw);
      if (!norm) continue;
      accepted.add(norm);
      accepted.add(stripLeadingThe(norm));
    }

    const baseKey = normalizeName(props.NAME);
    const extra = ALIASES[baseKey] || [];
    for (const alias of extra) {
      const norm = normalizeName(alias);
      if (norm) {
        accepted.add(norm);
        accepted.add(stripLeadingThe(norm));
      }
    }

    return accepted;
  }

  const MISSED_STORAGE_KEY = "world-quiz-missed-v1";

  function loadMissedNames() {
    try {
      const raw = localStorage.getItem(MISSED_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) {
        missedNames = new Set(parsed.filter((x) => typeof x === "string"));
      }
    } catch (_) {
      missedNames = new Set();
    }
  }

  function saveMissedNames() {
    try {
      localStorage.setItem(MISSED_STORAGE_KEY, JSON.stringify([...missedNames]));
    } catch (_) {
      // Ignore storage failures
    }
  }

  function updateMissedBadge() {
    if (!missedCountEl) return;
    missedCountEl.textContent = String(missedNames.size);
    const missedChip = document.querySelector('.locate-chip[data-region="Missed"]');
    if (missedChip) {
      missedChip.classList.toggle("has-missed", missedNames.size > 0);
    }
  }

  function recordMissed(country) {
    if (!country || !country.name) return;
    if (!missedNames.has(country.name)) {
      missedNames.add(country.name);
      saveMissedNames();
      updateMissedBadge();
    }
  }

  function clearMissed(country) {
    if (!country || !country.name) return;
    if (missedNames.delete(country.name)) {
      saveMissedNames();
      updateMissedBadge();
    }
  }

  function isGlobeMode() {
    return currentArea === "Globe";
  }

  function isLocateMode() {
    return currentArea === "Locate";
  }

  function isUpscMode() {
    return currentArea === "UPSC";
  }

  function isAtlasMode() {
    return currentArea === "Atlas";
  }

  function isStatesMode() {
    return currentArea === "States";
  }

  function isGlobeView() {
    return isGlobeMode() || isAtlasMode() || isStatesMode();
  }

  function getProgressKey(area = currentArea) {
    return area === "Locate" ? `Locate:${locateRegion}` : area;
  }

  function isGlobalArea(area = currentArea) {
    if (area === "Locate") {
      return locateRegion === "World" || locateRegion === "Missed";
    }
    if (area === "Atlas") {
      return atlasRegion === "World";
    }
    if (area === "States") {
      return statesCountryFilter === "ALL";
    }
    return area === "World" || area === "Globe";
  }

  function getActiveContinent(area = currentArea) {
    if (area === "Locate") return locateRegion;
    if (area === "Atlas") return atlasRegion;
    return area;
  }

  function getAreaCountries(area = currentArea) {
    if (area === "Atlas") {
      if (atlasRegion === "World") return quizCountries;
      return quizCountries.filter((c) => c.continent === atlasRegion);
    }
    if (area === "Locate") {
      if (locateRegion === "Missed") {
        const solved = getSolvedSet(getProgressKey("Locate"));
        const revealed = getRevealedSet(getProgressKey("Locate"));
        return quizCountries.filter(
          (c) => missedNames.has(c.name) || solved.has(c.id) || revealed.has(c.id)
        );
      }
      if (locateRegion === "World") return quizCountries;
      return quizCountries.filter((c) => c.continent === locateRegion);
    }
    if (area === "World" || area === "Globe") return quizCountries;
    return quizCountries.filter((c) => c.continent === area);
  }

  function getSolvedSet(key = getProgressKey()) {
    if (!solvedByArea[key]) {
      solvedByArea[key] = new Set();
    }
    return solvedByArea[key];
  }

  function getRevealedSet(key = getProgressKey()) {
    if (!revealedByArea[key]) {
      revealedByArea[key] = new Set();
    }
    return revealedByArea[key];
  }

  function getRemainingCountries(area = currentArea) {
    const key = getProgressKey(area);
    const solved = getSolvedSet(key);
    const revealed = getRevealedSet(key);
    return getAreaCountries(area).filter((c) => !solved.has(c.id) && !revealed.has(c.id));
  }

  function buildHintText(displayName, step) {
    const chars = Array.from(displayName);
    const isLetter = (ch) => /\p{L}/u.test(ch);
    const letterIndices = [];
    const wordStartIndices = new Set();

    let atWordStart = true;
    chars.forEach((ch, idx) => {
      if (isLetter(ch)) {
        letterIndices.push(idx);
        if (atWordStart) {
          wordStartIndices.add(idx);
          atWordStart = false;
        }
      } else {
        atWordStart = true;
      }
    });

    const revealedIndices = new Set(wordStartIndices);
    const maxExtra = Math.max(0, Math.floor(letterIndices.length * 0.6) - revealedIndices.size);
    const extraNeeded = Math.min(Math.max(0, step - 1), maxExtra);

    let added = 0;
    for (const idx of letterIndices) {
      if (added >= extraNeeded) break;
      if (!revealedIndices.has(idx)) {
        revealedIndices.add(idx);
        added += 1;
      }
    }

    const masked = chars
      .map((ch, idx) => {
        if (!isLetter(ch)) return ch === " " ? "  " : ch;
        return revealedIndices.has(idx) ? ch : "_";
      })
      .join(" ")
      .replace(/\s{3,}/g, "   ");

    const count = letterIndices.length;
    return `Hint: ${masked} (${count} ${count === 1 ? "letter" : "letters"})`;
  }

  function setFeedback(kind, message) {
    feedbackEl.className = "feedback" + (kind ? ` ${kind}` : "");
    feedbackEl.textContent = message;
  }

  function simplifyRingForGlobe(ring, minSqDist) {
    if (ring.length <= 40) return ring;
    const out = [ring[0]];
    let prev = ring[0];
    for (let i = 1; i < ring.length - 1; i++) {
      const pt = ring[i];
      const dx = pt[0] - prev[0];
      const dy = pt[1] - prev[1];
      if (dx * dx + dy * dy >= minSqDist) {
        out.push(pt);
        prev = pt;
      }
    }
    out.push(ring[ring.length - 1]);
    return out.length >= 4 ? out : ring;
  }

  function simplifyGeometryForGlobe(geom, minSqDist = 0.08) {
    if (geom.type === "Polygon") {
      return {
        type: "Polygon",
        coordinates: geom.coordinates.map((r) => simplifyRingForGlobe(r, minSqDist)),
      };
    }
    if (geom.type === "MultiPolygon") {
      return {
        type: "MultiPolygon",
        coordinates: geom.coordinates.map((p) =>
          p.map((r) => simplifyRingForGlobe(r, minSqDist))
        ),
      };
    }
    return geom;
  }

  function updateGlobeMetrics() {
    const rect = mapContainer.getBoundingClientRect();
    width = Math.max(320, rect.width || 1000);
    height = Math.max(260, rect.height || 560);
    const usableHeight = Math.max(180, height - 125);
    globeBaseRadius = Math.max(120, Math.min(width, usableHeight) * 0.44);
    globeProjection
      .translate([width / 2, usableHeight / 2 + 14])
      .scale(globeBaseRadius * globeScaleMult)
      .rotate(globeRotation);
    globePathGenerator = d3.geoPath(globeProjection);
  }

  const ATLAS_CENTERS = {
    Africa: [20, 2, 1.55],
    Asia: [88, 30, 1.5],
    Europe: [15, 52, 2.3],
    "North America": [-100, 42, 1.55],
    "South America": [-60, -18, 1.75],
    Oceania: [142, -22, 1.75],
  };

  function animateGlobeTo(lon, lat, targetScale, duration = 550) {
    setGlobeSpinning(false);
    stopGlobeTween();
    const normStartLon = ((((globeRotation[0] + 180) % 360) + 360) % 360) - 180;
    const startRot = [normStartLon, globeRotation[1], 0];
    const deltaLon = (((-lon - normStartLon + 540) % 360) + 360) % 360 - 180;
    const endRot = [normStartLon + deltaLon, Math.max(-82, Math.min(82, -lat)), 0];
    const interpRot = d3.interpolateArray(startRot, endRot);
    const interpScale = d3.interpolateNumber(globeScaleMult, targetScale);
    const startTime = performance.now();

    const animateStep = (now) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = d3.easeCubicInOut(t);
      globeRotation = interpRot(eased);
      globeScaleMult = interpScale(eased);
      renderGlobeFrame();
      if (t < 1 && isGlobeView()) {
        globeTweenId = requestAnimationFrame(animateStep);
      } else {
        globeTweenId = null;
      }
    };
    globeTweenId = requestAnimationFrame(animateStep);
  }

  function renderGlobeFrame() {
    if (!isGlobeView()) return;
    const usableHeight = Math.max(180, height - 125);
    globeProjection
      .translate([width / 2, usableHeight / 2 + 14])
      .scale(globeBaseRadius * globeScaleMult)
      .rotate(globeRotation);

    globeSpherePath.attr("d", globePathGenerator);
    graticulePath.datum(d3.geoGraticule10()).attr("d", globePathGenerator);

    const useFullRes = !globeSpinning || globeScaleMult > 2.2;
    countriesGroup
      .selectAll("path.country")
      .attr("d", (d) => globePathGenerator(useFullRes ? d : d.globeFeature) || "");

    if (isAtlasMode()) {
      updateAtlasGlobeLabels();
    }
    if (isStatesMode()) {
      renderStatesCanvas();
    }
  }

  function updateSpinButton() {
    const showGlobeControls = isGlobeView();
    if (globeSpinBtn) {
      globeSpinBtn.hidden = !showGlobeControls;
      globeSpinBtn.textContent = globeSpinning ? "Pause" : "Spin";
      globeSpinBtn.classList.toggle("is-active", globeSpinning);
      globeSpinBtn.title = globeSpinning ? "Pause globe rotation" : "Resume globe rotation";
    }
    if (globeSpeedBar) {
      globeSpeedBar.hidden = !showGlobeControls;
    }
    if (globeSpeedSlider) {
      globeSpeedSlider.value = globeSpinning ? String(globeSpinSpeed) : "0";
    }
    if (globeSpeedValue) {
      globeSpeedValue.textContent =
        globeSpinning && globeSpinSpeed > 0 ? `${globeSpinSpeed}x` : "Off";
    }
  }

  function stopGlobeTween() {
    if (globeTweenId) {
      cancelAnimationFrame(globeTweenId);
      globeTweenId = null;
    }
  }

  function stopGlobeLoop() {
    if (globeAnimId) {
      cancelAnimationFrame(globeAnimId);
      globeAnimId = null;
    }
    stopGlobeTween();
  }

  function startGlobeLoop() {
    if (globeAnimId) return;
    const tick = () => {
      if (!isGlobeView() || !globeSpinning) {
        globeAnimId = null;
        return;
      }
      globeRotation = [globeRotation[0] + 0.16 * globeSpinSpeed, globeRotation[1], 0];
      renderGlobeFrame();
      globeAnimId = requestAnimationFrame(tick);
    };
    globeAnimId = requestAnimationFrame(tick);
  }

  function setGlobeSpinning(spinning) {
    globeSpinning = spinning;
    updateSpinButton();
    if (isGlobeView()) {
      if (spinning) {
        stopGlobeTween();
        startGlobeLoop();
      } else {
        stopGlobeLoop();
        renderGlobeFrame();
      }
    }
  }

  function setupProjectionAndPaths() {
    const rect = mapContainer.getBoundingClientRect();
    width = Math.max(320, rect.width || 1000);
    height = Math.max(260, rect.height || 560);

    projection = d3
      .geoNaturalEarth1()
      .rotate([-11, 0])
      .fitExtent(
        [
          [16, 16],
          [width - 16, height - 110],
        ],
        { type: "FeatureCollection", features: countries }
      );
    pathGenerator = d3.geoPath(projection);

    for (const c of quizCountries) {
      const primary = getPrimaryPolygon(c);
      const pt = pathGenerator.centroid(primary);
      const geoPt = d3.geoCentroid(primary);
      const [[x0, y0], [x1, y1]] = pathGenerator.bounds(primary);
      c.labelPoint = pt && Number.isFinite(pt[0]) && Number.isFinite(pt[1]) ? pt : null;
      c.labelGeoPoint = geoPt && Number.isFinite(geoPt[0]) && Number.isFinite(geoPt[1]) ? geoPt : null;
      c.labelSize = Math.max(x1 - x0, y1 - y0);
      c.labelArea = pathGenerator.area(primary);
    }

    updateGlobeMetrics();

    if (isGlobeView()) {
      if (isAtlasMode()) {
        renderAtlasLabels();
      }
      renderGlobeFrame();
    } else {
      graticulePath.datum(d3.geoGraticule10()).attr("d", pathGenerator);
      countriesGroup.selectAll("path.country").attr("d", pathGenerator);
      if (isUpscMode()) {
        renderHistoryLayer(false);
      }
    }
  }

  function fitBoundsRect(bounds, animate = true, xShiftFrac = 0) {
    const [minLon, minLat, maxLon, maxLat] = bounds;
    const nw = projection([minLon, maxLat]);
    const se = projection([maxLon, minLat]);
    if (!nw || !se) return;

    const x0 = Math.min(nw[0], se[0]);
    const x1 = Math.max(nw[0], se[0]);
    const y0 = Math.min(nw[1], se[1]);
    const y1 = Math.max(nw[1], se[1]);

    const boxWidth = Math.max(1, x1 - x0);
    const boxHeight = Math.max(1, y1 - y0);

    const usableHeight = Math.max(180, height - 125);
    const padX = width * 0.06;
    const padY = usableHeight * 0.06;

    const scale = Math.min(
      14,
      Math.max(0.85, Math.min((width - padX * 2) / boxWidth, (usableHeight - padY * 2) / boxHeight))
    );

    const cx = (x0 + x1) / 2;
    const cy = (y0 + y1) / 2;
    const tx = width / 2 + width * xShiftFrac - scale * cx;
    const ty = usableHeight / 2 + 12 - scale * cy;
    const transform = d3.zoomIdentity.translate(tx, ty).scale(scale);

    if (animate) {
      svg.transition().duration(550).call(zoomBehavior.transform, transform);
    } else {
      svg.call(zoomBehavior.transform, transform);
    }
  }

  function fitUpscScope(scope = "india", animate = true) {
    const bounds = UPSC_SCOPES[scope] || UPSC_SCOPES.india;
    const shift = width > 780 && scope === "india" ? 0.1 : 0;
    fitBoundsRect(bounds, animate, shift);
  }

  function fitAreaView(area, animate = true) {
    if (area === "Globe") {
      stopGlobeTween();
      globeScaleMult = 1;
      globeRotation = [globeRotation[0], -18, 0];
      setGlobeSpinning(true);
      renderGlobeFrame();
      return;
    }

    if (area === "Atlas") {
      if (atlasRegion === "World") {
        stopGlobeTween();
        globeScaleMult = 1;
        globeRotation = [globeRotation[0], -18, 0];
        setGlobeSpinning(true);
        renderGlobeFrame();
      } else {
        const [lon, lat, sc] = ATLAS_CENTERS[atlasRegion] || [20, 15, 1.5];
        if (animate) {
          animateGlobeTo(lon, lat, sc);
        } else {
          setGlobeSpinning(false);
          globeRotation = [-lon, -lat, 0];
          globeScaleMult = sc;
          renderGlobeFrame();
        }
      }
      return;
    }

    if (area === "States") {
      if (statesCountryFilter === "ALL") {
        stopGlobeTween();
        globeScaleMult = 1;
        globeRotation = [globeRotation[0], -18, 0];
        setGlobeSpinning(true);
        renderGlobeFrame();
      } else {
        const cObj = countries.find((c) => c.name === statesCountryFilter);
        if (cObj) {
          zoomToTarget(cObj, 16);
        }
      }
      return;
    }

    if (area === "UPSC") {
      const ev = getActiveUpscEvent();
      const scope = upscMode === "quiz" ? "india" : (ev && ev.viewScope) || "india";
      upscLastScope = scope;
      fitUpscScope(scope, animate);
      return;
    }

    const viewArea =
      area === "Locate"
        ? locateRegion === "Missed"
          ? "World"
          : locateRegion
        : area === "Atlas"
          ? atlasRegion
          : area;
    if (viewArea === "World") {
      if (animate) {
        svg.transition().duration(450).call(zoomBehavior.transform, d3.zoomIdentity);
      } else {
        svg.call(zoomBehavior.transform, d3.zoomIdentity);
      }
      return;
    }

    fitBoundsRect(AREA_BOUNDS[viewArea] || AREA_BOUNDS.World, animate, 0);
  }

  function getPrimaryPolygon(target) {
    if (!target || !target.geometry) return target;
    if (target.geometry.type !== "MultiPolygon") return target;
    let bestPoly = null;
    let bestArea = -1;
    for (const polyCoords of target.geometry.coordinates) {
      const poly = { type: "Polygon", coordinates: polyCoords };
      const pt = pathGenerator.centroid(poly);
      const area = pathGenerator.area(poly);
      if (target.continent === "Oceania" && pt && pt[0] < width * 0.5) continue;
      if (area > bestArea) {
        bestArea = area;
        bestPoly = poly;
      }
    }
    return bestPoly || target;
  }

  function zoomToTarget(explicitTarget = null, maxScaleCap = 28) {
    const target =
      explicitTarget || (targetCountryId ? countries.find((c) => c.id === targetCountryId) : null);
    if (!target || !target.geometry) return;

    const focusFeature = getPrimaryPolygon(target);

    if (isGlobeView()) {
      const [lon, lat] = d3.geoCentroid(focusFeature);
      if (!Number.isFinite(lon) || !Number.isFinite(lat)) return;

      const [[x0, y0], [x1, y1]] = pathGenerator.bounds(focusFeature);
      const boxW = Math.max(4, x1 - x0);
      const boxH = Math.max(4, y1 - y0);
      const targetScale = Math.min(6, Math.max(1.2, Math.min(180 / boxW, 180 / boxH)));
      animateGlobeTo(lon, lat, targetScale);
      return;
    }

    const [[x0, y0], [x1, y1]] = pathGenerator.bounds(focusFeature);
    if (!Number.isFinite(x0) || !Number.isFinite(x1)) return;

    const usableHeight = Math.max(180, height - 125);
    const boxW = Math.max(6, x1 - x0);
    const boxH = Math.max(6, y1 - y0);
    const scale = Math.min(
      maxScaleCap,
      Math.max(2.2, Math.min((width * 0.35) / boxW, (usableHeight * 0.35) / boxH))
    );

    const cx = (x0 + x1) / 2;
    const cy = (y0 + y1) / 2;
    const tx = width / 2 - scale * cx;
    const ty = usableHeight / 2 + 12 - scale * cy;
    const transform = d3.zoomIdentity.translate(tx, ty).scale(scale);
    svg.transition().duration(450).call(zoomBehavior.transform, transform);
  }

  function buildLocateCompassHint(target) {
    const focusFeature = getPrimaryPolygon(target);
    const [lon, lat] = d3.geoCentroid(focusFeature);
    const contCountries = quizCountries.filter((c) => c.continent === target.continent);
    let minLon = Infinity;
    let maxLon = -Infinity;
    let minLat = Infinity;
    let maxLat = -Infinity;

    for (const c of contCountries) {
      const [cLon, cLat] = d3.geoCentroid(getPrimaryPolygon(c));
      if (Number.isFinite(cLon) && Number.isFinite(cLat)) {
        minLon = Math.min(minLon, cLon);
        maxLon = Math.max(maxLon, cLon);
        minLat = Math.min(minLat, cLat);
        maxLat = Math.max(maxLat, cLat);
      }
    }

    const latSpan = Math.max(1, maxLat - minLat);
    const lonSpan = Math.max(1, maxLon - minLon);
    const latPos = (lat - minLat) / latSpan;
    const lonPos = (lon - minLon) / lonSpan;

    const ns = latPos > 0.64 ? "Northern" : latPos < 0.36 ? "Southern" : "Central";
    const ew = lonPos > 0.64 ? "Eastern" : lonPos < 0.36 ? "Western" : "";
    const dir = ew && ns === "Central" ? ew : ew ? `${ns} / ${ew}` : ns;
    return `Hint: ${dir} ${target.continent}`;
  }

  function pickNextTarget(excludeId = null) {
    const remaining = getRemainingCountries(currentArea);
    hintStep = 0;

    if (remaining.length === 0) {
      targetCountryId = null;
      return;
    }

    const candidates =
      remaining.length > 1 && excludeId
        ? remaining.filter((c) => c.id !== excludeId)
        : remaining;

    const choice = candidates[Math.floor(Math.random() * candidates.length)];
    targetCountryId = choice.id;
  }

  function getUpscEvents() {
    const custom = Array.isArray(publicSiteState.customUpscEvents)
      ? publicSiteState.customUpscEvents
      : [];
    const all = [...(upscData.events || []), ...custom].sort((a, b) => a.year - b.year);
    if (upscEra === "all") return all;
    return all.filter((e) => e.era === upscEra);
  }

  function getActiveUpscEvent() {
    const list = getUpscEvents();
    if (!list.length) return null;
    const idx = Math.max(0, Math.min(upscIndex, list.length - 1));
    return list[idx];
  }

  function stopUpscPlayback() {
    upscPlaying = false;
    if (upscPlayTimer) {
      clearTimeout(upscPlayTimer);
      upscPlayTimer = null;
    }
    if (upscPlayBtn) {
      upscPlayBtn.textContent = "Play";
    }
  }

  function scheduleUpscNext() {
    if (upscPlayTimer) {
      clearTimeout(upscPlayTimer);
      upscPlayTimer = null;
    }
    if (!isUpscMode() || upscMode !== "timeline" || !upscPlaying) return;
    const delay = Math.round(2800 / upscSpeed);
    upscPlayTimer = setTimeout(() => {
      if (!isUpscMode() || upscMode !== "timeline" || !upscPlaying) return;
      const list = getUpscEvents();
      if (!list.length) return;
      if (upscIndex >= list.length - 1) {
        stopUpscPlayback();
        return;
      }
      upscIndex += 1;
      renderUpscUI(true);
      scheduleUpscNext();
    }, delay);
  }

  function rescaleHistoryLayer() {
    if (!isUpscMode()) return;
    const k = Math.max(0.85, flatZoomK);
    historyLayer.selectAll("circle.history-trail-pin").attr("r", 4.8 / k);
    historyLayer.selectAll("circle.history-active-pin").attr("r", 6.5 / k);
    historyLayer.selectAll("circle.history-active-pulse").attr("r", 7.8 / k);
    historyLayer
      .selectAll("text.history-label")
      .style("font-size", `${11.5 / k}px`)
      .attr("dx", 9 / k)
      .attr("dy", 4 / k)
      .style("stroke-width", `${3 / k}px`);
  }

  function renderHistoryLayer(animateRoute = true) {
    if (!isUpscMode()) {
      historyLayer.style("display", "none").selectAll("*").remove();
      return;
    }

    historyLayer.style("display", null).raise();
    historyLayer.selectAll("*").remove();

    if (upscMode === "quiz" && upscCurrentQuestion && upscCurrentQuestion.kind === "map") {
      const pins = upscCurrentQuestion.mapPins || [];
      historyLayer
        .selectAll("circle.history-trail-pin")
        .data(pins, (d) => d.id)
        .join("circle")
        .attr("class", (d) => {
          const st = upscMapPinStatus[d.id];
          if (st === "right") return "history-trail-pin quiz-right";
          if (st === "wrong") return "history-trail-pin quiz-wrong";
          return "history-trail-pin";
        })
        .attr("cx", (d) => {
          const pt = projection(d.coords);
          return pt ? pt[0] : -9999;
        })
        .attr("cy", (d) => {
          const pt = projection(d.coords);
          return pt ? pt[1] : -9999;
        })
        .on("click", (event, d) => {
          event.stopPropagation();
          handleUpscMapPinClick(d);
        });

      rescaleHistoryLayer();
      return;
    }

    if (upscMode !== "timeline") return;

    const list = getUpscEvents();
    const active = getActiveUpscEvent();
    if (!active) return;

    if (active.route && active.route.length >= 2) {
      const routeFeature = { type: "LineString", coordinates: active.route };
      const routePath = historyLayer
        .append("path")
        .datum(routeFeature)
        .attr("class", "history-route")
        .attr("d", pathGenerator);

      if (animateRoute && routePath.node() && routePath.node().getTotalLength) {
        const len = routePath.node().getTotalLength();
        if (len > 0) {
          routePath
            .attr("stroke-dasharray", `${len} ${len}`)
            .attr("stroke-dashoffset", len)
            .transition()
            .duration(Math.round(750 / upscSpeed))
            .ease(d3.easeCubicOut)
            .attr("stroke-dashoffset", 0);
        }
      }
    }

    const trailEvents = list.slice(0, upscIndex);
    historyLayer
      .selectAll("circle.history-trail-pin")
      .data(trailEvents, (d) => d.id)
      .join("circle")
      .attr("class", "history-trail-pin")
      .attr("cx", (d) => {
        const pt = projection(d.coords);
        return pt ? pt[0] : -9999;
      })
      .attr("cy", (d) => {
        const pt = projection(d.coords);
        return pt ? pt[1] : -9999;
      })
      .on("click", (event, d) => {
        event.stopPropagation();
        const idx = list.findIndex((item) => item.id === d.id);
        if (idx >= 0) {
          stopUpscPlayback();
          upscIndex = idx;
          renderUpscUI(true);
        }
      })
      .append("title")
      .text((d) => `${d.yearLabel} — ${d.title}`);

    const activePt = projection(active.coords);
    if (activePt) {
      historyLayer
        .append("circle")
        .attr("class", "history-active-pulse")
        .attr("cx", activePt[0])
        .attr("cy", activePt[1]);

      historyLayer
        .append("circle")
        .attr("class", "history-active-pin")
        .attr("cx", activePt[0])
        .attr("cy", activePt[1]);

      const shortPlace = active.place.split(",")[0].split("→")[0].trim();
      historyLayer
        .append("text")
        .attr("class", "history-label")
        .attr("x", activePt[0])
        .attr("y", activePt[1])
        .text(`${active.yearLabel} · ${shortPlace}`);
    }

    rescaleHistoryLayer();
  }

  function shuffleArray(items) {
    const arr = [...items];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function generateUpscQuestion() {
    const pool = getUpscEvents();
    upscOrderSelection = [];
    upscQuizAnswered = false;
    upscMapPinStatus = {};

    if (upscQuizFeedbackEl) {
      upscQuizFeedbackEl.className = "feedback";
      upscQuizFeedbackEl.textContent = "";
    }

    const availableKinds = ["ruler", "map"];
    const uniqueYearPool = [];
    const seenYears = new Set();
    for (const ev of pool) {
      if (!seenYears.has(ev.year)) {
        seenYears.add(ev.year);
        uniqueYearPool.push(ev);
      }
    }
    if (uniqueYearPool.length >= 4) {
      availableKinds.push("chronology");
    }

    let kind = upscQuizFilter;
    if (kind === "mixed" || !availableKinds.includes(kind)) {
      kind = availableKinds[Math.floor(Math.random() * availableKinds.length)];
    }

    if (kind === "chronology") {
      const chosen = shuffleArray(uniqueYearPool).slice(0, 4);
      const sorted = [...chosen].sort((a, b) => a.year - b.year);
      upscCurrentQuestion = {
        kind: "chronology",
        label: "Chronology",
        prompt: "Select these 4 events in chronological order (earliest → latest):",
        options: chosen,
        correctIds: sorted.map((e) => e.id),
      };
    } else if (kind === "map") {
      const indiaPool = pool.filter((e) => e.viewScope === "india" || e.coords[0] > 68);
      const target = indiaPool[Math.floor(Math.random() * indiaPool.length)] || pool[0];
      const dedupPins = [];
      const seenCoord = new Set();
      dedupPins.push(target);
      seenCoord.add(`${target.coords[0].toFixed(1)},${target.coords[1].toFixed(1)}`);
      for (const ev of shuffleArray(indiaPool)) {
        const ck = `${ev.coords[0].toFixed(1)},${ev.coords[1].toFixed(1)}`;
        if (!seenCoord.has(ck)) {
          seenCoord.add(ck);
          dedupPins.push(ev);
        }
        if (dedupPins.length >= 12) break;
      }
      upscCurrentQuestion = {
        kind: "map",
        label: "Map Pin",
        prompt: `Click the location on the map for: ${target.title} (${target.yearLabel})`,
        target,
        mapPins: dedupPins,
      };
      fitUpscScope("india", true);
    } else {
      const target = pool[Math.floor(Math.random() * pool.length)];
      const distractors = [];
      const seenRuler = new Set([target.ruler]);
      for (const ev of shuffleArray(upscData.events || [])) {
        if (!seenRuler.has(ev.ruler)) {
          seenRuler.add(ev.ruler);
          distractors.push(ev.ruler);
        }
        if (distractors.length >= 3) break;
      }
      upscCurrentQuestion = {
        kind: "ruler",
        label: "Viceroy & Facts",
        prompt: `Who was in power / ruler during ${target.title} (${target.yearLabel})?`,
        target,
        correctAnswer: target.ruler,
        choices: shuffleArray([target.ruler, ...distractors]),
      };
    }

    renderUpscQuizUI();
    renderHistoryLayer(false);
  }

  function handleUpscMapPinClick(pin) {
    if (!isUpscMode() || upscMode !== "quiz" || !upscCurrentQuestion) return;
    if (upscCurrentQuestion.kind !== "map" || upscQuizAnswered) return;

    const target = upscCurrentQuestion.target;
    const sameSpot =
      pin.id === target.id ||
      (Math.abs(pin.coords[0] - target.coords[0]) < 0.15 &&
        Math.abs(pin.coords[1] - target.coords[1]) < 0.15);

    if (sameSpot) {
      upscQuizAnswered = true;
      upscQuizTotal += 1;
      upscQuizRight += 1;
      upscMapPinStatus[pin.id] = "right";
      upscQuizFeedbackEl.className = "feedback right";
      upscQuizFeedbackEl.textContent = `Right — ${target.place} (${target.yearLabel})`;
    } else {
      upscQuizAnswered = true;
      upscQuizTotal += 1;
      upscMapPinStatus[pin.id] = "wrong";
      upscMapPinStatus[target.id] = "right";
      upscQuizFeedbackEl.className = "feedback wrong";
      upscQuizFeedbackEl.textContent = `Wrong — you clicked ${pin.place.split(",")[0]}. Correct: ${target.place.split(",")[0]}`;
    }
    renderUpscQuizUI();
    renderHistoryLayer(false);
  }

  function renderUpscQuizUI() {
    if (!upscQuizView || !upscCurrentQuestion) return;
    const q = upscCurrentQuestion;

    upscQuizTypeEl.textContent = q.label;
    upscQuizScoreEl.textContent = `Score: ${upscQuizRight} / ${upscQuizTotal}`;
    solvedCountEl.textContent = String(upscQuizRight);
    totalCountEl.textContent = String(upscQuizTotal);
    upscQuizQuestionEl.textContent = q.prompt;
    upscQuizOptionsEl.innerHTML = "";

    if (q.kind === "chronology") {
      upscQuizCheckBtn.hidden = false;
      upscQuizCheckBtn.disabled = upscQuizAnswered || upscOrderSelection.length !== 4;

      q.options.forEach((ev) => {
        const btn = document.createElement("button");
        btn.type = "button";
        const orderPos = upscOrderSelection.indexOf(ev.id);
        let cls = "upsc-opt-btn";
        if (upscQuizAnswered) {
          const expectedPos = q.correctIds.indexOf(ev.id);
          cls += orderPos === expectedPos ? " correct" : " incorrect";
        } else if (orderPos >= 0) {
          cls += " selected";
        }
        btn.className = cls;
        btn.disabled = upscQuizAnswered;

        const labelSpan = document.createElement("span");
        labelSpan.textContent = upscQuizAnswered ? `${ev.yearLabel} · ${ev.title}` : ev.title;
        btn.appendChild(labelSpan);

        if (orderPos >= 0) {
          const badge = document.createElement("span");
          badge.className = "upsc-order-badge";
          badge.textContent = String(orderPos + 1);
          btn.appendChild(badge);
        }

        btn.addEventListener("click", () => {
          if (upscQuizAnswered) return;
          const idx = upscOrderSelection.indexOf(ev.id);
          if (idx >= 0) {
            upscOrderSelection.splice(idx, 1);
          } else if (upscOrderSelection.length < 4) {
            upscOrderSelection.push(ev.id);
          }
          renderUpscQuizUI();
        });
        upscQuizOptionsEl.appendChild(btn);
      });
    } else if (q.kind === "ruler") {
      upscQuizCheckBtn.hidden = true;
      q.choices.forEach((choiceText) => {
        const btn = document.createElement("button");
        btn.type = "button";
        let cls = "upsc-opt-btn";
        if (upscQuizAnswered) {
          if (choiceText === q.correctAnswer) cls += " correct";
          else if (choiceText === q.pickedChoice) cls += " incorrect";
        }
        btn.className = cls;
        btn.disabled = upscQuizAnswered;
        btn.textContent = choiceText;
        btn.addEventListener("click", () => {
          if (upscQuizAnswered) return;
          upscQuizAnswered = true;
          q.pickedChoice = choiceText;
          upscQuizTotal += 1;
          if (choiceText === q.correctAnswer) {
            upscQuizRight += 1;
            upscQuizFeedbackEl.className = "feedback right";
            upscQuizFeedbackEl.textContent = `Right — ${q.target.points[0]}`;
          } else {
            upscQuizFeedbackEl.className = "feedback wrong";
            upscQuizFeedbackEl.textContent = `Wrong — Correct: ${q.correctAnswer}`;
          }
          renderUpscQuizUI();
        });
        upscQuizOptionsEl.appendChild(btn);
      });
    } else {
      upscQuizCheckBtn.hidden = true;
      const hintNote = document.createElement("div");
      hintNote.className = "prompt-hint";
      hintNote.textContent = upscQuizAnswered
        ? "Click Next Question to continue."
        : "Click one of the pins on the India map.";
      upscQuizOptionsEl.appendChild(hintNote);
    }
  }

  function renderUpscUI(animateRoute = true) {
    if (!isUpscMode()) return;

    upscModeButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.upscMode === upscMode);
    });
    upscEraButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.era === upscEra);
    });
    upscQuizFilterButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.quizFilter === upscQuizFilter);
    });

    if (upscEventView) upscEventView.hidden = upscMode !== "timeline";
    if (upscQuizView) upscQuizView.hidden = upscMode !== "quiz";
    if (upscTimelineControls) upscTimelineControls.hidden = upscMode !== "timeline";
    if (upscQuizBar) upscQuizBar.hidden = upscMode !== "quiz";

    if (upscMode === "quiz") {
      if (!upscCurrentQuestion) {
        generateUpscQuestion();
      } else {
        renderUpscQuizUI();
        renderHistoryLayer(false);
      }
      return;
    }

    const list = getUpscEvents();
    if (!list.length) return;
    if (upscIndex >= list.length) upscIndex = list.length - 1;
    if (upscIndex < 0) upscIndex = 0;

    const ev = list[upscIndex];
    solvedCountEl.textContent = String(upscIndex + 1);
    totalCountEl.textContent = String(list.length);

    if (upscYearPill) upscYearPill.textContent = ev.yearLabel;
    if (upscEraBadge) upscEraBadge.textContent = UPSC_ERA_NAMES[ev.era] || "Modern History";
    if (upscEventTitle) upscEventTitle.textContent = ev.title;
    if (upscEventPlace) upscEventPlace.textContent = ev.place;
    if (upscRulerEl) upscRulerEl.textContent = ev.ruler;
    if (upscLeadersEl) upscLeadersEl.textContent = ev.leaders;
    if (upscPointsEl) {
      upscPointsEl.innerHTML = "";
      ev.points.forEach((ptText) => {
        const li = document.createElement("li");
        li.textContent = ptText;
        upscPointsEl.appendChild(li);
      });
    }

    if (upscScrubber) {
      upscScrubber.min = "0";
      upscScrubber.max = String(Math.max(0, list.length - 1));
      upscScrubber.value = String(upscIndex);
    }
    if (upscYearBadge) upscYearBadge.textContent = ev.yearLabel;
    if (upscPrevBtn) upscPrevBtn.disabled = upscIndex <= 0;
    if (upscNextBtn) upscNextBtn.disabled = upscIndex >= list.length - 1;
    if (upscSpeedBtn) upscSpeedBtn.textContent = `${upscSpeed}x`;
    if (upscTicksEl) {
      const first = list[0];
      const mid = list[Math.floor(list.length / 2)];
      const last = list[list.length - 1];
      upscTicksEl.innerHTML = `<span>${first.year}</span><span>${mid.year}</span><span>${last.year}</span>`;
    }

    const scope = ev.viewScope || "india";
    if (scope !== upscLastScope) {
      upscLastScope = scope;
      fitUpscScope(scope, true);
    }

    renderHistoryLayer(animateRoute);
  }

  const ATLAS_LANDMARKS = [
    { id: "taj-mahal", name: "Taj Mahal", city: "Agra", era: "1632–1653", countryName: "India", continent: "Asia", coords: [78.04, 27.17], icon: "dome" },
    { id: "great-wall", name: "Great Wall of China", city: "Beijing", era: "Ming Dynasty", countryName: "China", continent: "Asia", coords: [116.57, 40.43], icon: "wall" },
    { id: "burj-khalifa", name: "Burj Khalifa", city: "Dubai", era: "828m · 2010", countryName: "United Arab Emirates", continent: "Asia", coords: [55.27, 25.20], icon: "spire" },
    { id: "tokyo-skytree", name: "Tokyo Skytree", city: "Tokyo", era: "634m · 2012", countryName: "Japan", continent: "Asia", coords: [139.81, 35.71], icon: "spire" },
    { id: "angkor-wat", name: "Angkor Wat", city: "Siem Reap", era: "12th Century", countryName: "Cambodia", continent: "Asia", coords: [103.87, 13.41], icon: "temple" },
    { id: "petra", name: "Al-Khazneh (Petra)", city: "Ma'an", era: "1st Century BCE", countryName: "Jordan", continent: "Asia", coords: [35.44, 30.33], icon: "arch" },
    { id: "petronas", name: "Petronas Towers", city: "Kuala Lumpur", era: "1998", countryName: "Malaysia", continent: "Asia", coords: [101.71, 3.16], icon: "twin" },
    { id: "taipei-101", name: "Taipei 101", city: "Taipei", era: "2004", countryName: "Taiwan", continent: "Asia", coords: [121.56, 25.03], icon: "spire" },
    { id: "abraj-al-bait", name: "Abraj Al-Bait", city: "Mecca", era: "2012", countryName: "Saudi Arabia", continent: "Asia", coords: [39.83, 21.42], icon: "clock" },
    { id: "hagia-sophia", name: "Hagia Sophia", city: "Istanbul", era: "537 CE", countryName: "Turkey", continent: "Asia", coords: [28.98, 41.01], icon: "dome" },
    { id: "eiffel-tower", name: "Eiffel Tower", city: "Paris", era: "1889", countryName: "France", continent: "Europe", coords: [2.29, 48.86], icon: "tower" },
    { id: "big-ben", name: "Big Ben", city: "London", era: "1859", countryName: "United Kingdom", continent: "Europe", coords: [-0.12, 51.50], icon: "clock" },
    { id: "colosseum", name: "Colosseum", city: "Rome", era: "80 CE", countryName: "Italy", continent: "Europe", coords: [12.49, 41.89], icon: "arch" },
    { id: "sagrada-familia", name: "Sagrada Família", city: "Barcelona", era: "1882–Present", countryName: "Spain", continent: "Europe", coords: [2.17, 41.40], icon: "dome" },
    { id: "brandenburg-gate", name: "Brandenburg Gate", city: "Berlin", era: "1791", countryName: "Germany", continent: "Europe", coords: [13.38, 52.52], icon: "arch" },
    { id: "parthenon", name: "Parthenon", city: "Athens", era: "438 BCE", countryName: "Greece", continent: "Europe", coords: [23.73, 37.97], icon: "arch" },
    { id: "st-basils", name: "St. Basil's Cathedral", city: "Moscow", era: "1561", countryName: "Russia", continent: "Europe", coords: [37.62, 55.75], icon: "dome" },
    { id: "hallgrimskirkja", name: "Hallgrímskirkja", city: "Reykjavík", era: "1986", countryName: "Iceland", continent: "Europe", coords: [-21.93, 64.14], icon: "spire" },
    { id: "pyramids-giza", name: "Pyramids of Giza", city: "Giza", era: "c. 2560 BCE", countryName: "Egypt", continent: "Africa", coords: [31.13, 29.98], icon: "pyramid" },
    { id: "hassan-ii", name: "Hassan II Mosque", city: "Casablanca", era: "1993", countryName: "Morocco", continent: "Africa", coords: [-7.63, 33.61], icon: "dome" },
    { id: "lalibela", name: "Lalibela Rock Churches", city: "Lalibela", era: "12th Century", countryName: "Ethiopia", continent: "Africa", coords: [39.04, 12.03], icon: "temple" },
    { id: "djenne", name: "Great Mosque of Djenné", city: "Djenné", era: "1907", countryName: "Mali", continent: "Africa", coords: [-4.55, 13.91], icon: "temple" },
    { id: "renaissance-monument", name: "African Renaissance", city: "Dakar", era: "2010", countryName: "Senegal", continent: "Africa", coords: [-17.49, 14.72], icon: "monument" },
    { id: "statue-liberty", name: "Statue of Liberty", city: "New York", era: "1886", countryName: "United States of America", continent: "North America", coords: [-74.04, 40.69], icon: "monument" },
    { id: "cn-tower", name: "CN Tower", city: "Toronto", era: "1976", countryName: "Canada", continent: "North America", coords: [-79.39, 43.64], icon: "spire" },
    { id: "chichen-itza", name: "El Castillo (Chichén Itzá)", city: "Yucatán", era: "c. 900 CE", countryName: "Mexico", continent: "North America", coords: [-88.57, 20.68], icon: "pyramid" },
    { id: "golden-gate", name: "Golden Gate Bridge", city: "San Francisco", era: "1937", countryName: "United States of America", continent: "North America", coords: [-122.48, 37.82], icon: "opera" },
    { id: "christ-redeemer", name: "Christ the Redeemer", city: "Rio de Janeiro", era: "1931", countryName: "Brazil", continent: "South America", coords: [-43.21, -22.95], icon: "monument" },
    { id: "machu-picchu", name: "Machu Picchu", city: "Cusco Region", era: "c. 1450", countryName: "Peru", continent: "South America", coords: [-72.54, -13.16], icon: "pyramid" },
    { id: "obelisco", name: "Obelisco", city: "Buenos Aires", era: "1936", countryName: "Argentina", continent: "South America", coords: [-58.38, -34.60], icon: "spire" },
    { id: "gran-torre", name: "Gran Torre Santiago", city: "Santiago", era: "2013", countryName: "Chile", continent: "South America", coords: [-70.61, -33.42], icon: "spire" },
    { id: "sydney-opera", name: "Sydney Opera House", city: "Sydney", era: "1973", countryName: "Australia", continent: "Oceania", coords: [151.21, -33.86], icon: "opera" },
    { id: "sky-tower", name: "Sky Tower", city: "Auckland", era: "1997", countryName: "New Zealand", continent: "Oceania", coords: [174.76, -36.85], icon: "spire" },
  ];

  const LANDMARK_ICON_PATHS = {
    dome: "M-8,0 L8,0 L8,-5 L6,-5 L6,-10 L4,-10 L4,-6 C3,-13 -3,-13 -4,-6 L-4,-10 L-6,-10 L-6,-5 L-8,-5 Z M0,-14 L0,-11",
    tower: "M-6,0 L-2.2,-10 L-1.2,-20 L0,-24 L1.2,-20 L2.2,-10 L6,0 L3,0 L1.8,-5 L-1.8,-5 L-3,0 Z",
    spire: "M-3.5,0 L-2.4,-14 L-0.7,-16 L0,-25 L0.7,-16 L2.4,-14 L3.5,0 Z",
    pyramid: "M-9,0 L0,-16 L9,0 Z M-5,-5 L5,-5",
    arch: "M-8,0 L-8,-11 L8,-11 L8,0 L4.5,0 L4.5,-6 C4.5,-8.2 -4.5,-8.2 -4.5,-6 L-4.5,0 Z",
    clock: "M-3.5,0 L-3.5,-17 L0,-23 L3.5,-17 L3.5,0 Z M0,-13.5 L0,-11 L2,-11",
    twin: "M-6,0 L-4.5,-19 L-3.2,-22 L-1.8,-19 L-1,0 Z M1,0 L1.8,-19 L3.2,-22 L4.5,-19 L6,0 Z M-1.5,-9 L1.5,-9",
    monument: "M-4,0 L-3,-9 L-5.5,-13 L-1.5,-13 L0,-21 L1.5,-13 L5.5,-13 L3,-9 L4,0 Z",
    temple: "M-8,0 L-7,-5 L-5,-5 L-4,-12 L-1,-12 L0,-17 L1,-12 L4,-12 L5,-5 L7,-5 L8,0 Z",
    opera: "M-9,0 C-9,-10 -3,-15 0,-4 C1,-13 7,-14 9,0 Z",
    wall: "M-9,0 L-9,-8 L-6,-8 L-6,-5 L-3,-5 L-3,-9 L3,-9 L3,-5 L6,-5 L6,-8 L9,-8 L9,0 Z",
  };

  function getAtlasLandmarks() {
    if (atlasRegion === "World") return ATLAS_LANDMARKS;
    return ATLAS_LANDMARKS.filter((lm) => lm.continent === atlasRegion);
  }

  function selectAtlasLandmark(lm, shouldZoom = true) {
    if (!lm) return;
    atlasSelectedLandmarkId = lm.id;
    atlasSelectedId = null;
    if (atlasRegion !== "World" && lm.continent !== atlasRegion) {
      atlasRegion = "World";
    }
    updateUI();
    if (shouldZoom) {
      setGlobeSpinning(false);
      animateGlobeTo(lm.coords[0], lm.coords[1], Math.max(globeScaleMult, 2.3), 550);
    }
  }

  function updateAtlasLandmarkPositions() {
    if (!isAtlasMode() || !atlasShowLandmarks) return;
    const frontCenter = [-globeRotation[0], -globeRotation[1]];
    let riseIdx = 0;
    atlasLayer.selectAll("g.atlas-landmark").each(function (d) {
      const group = d3.select(this);
      const dist = d3.geoDistance(d.coords, frontCenter);
      if (dist >= Math.PI / 2 - 0.14) {
        group.style("display", "none").classed("is-rising", false);
        visibleLandmarkIds.delete(d.id);
        return;
      }
      const pt = globeProjection(d.coords);
      if (!pt || !Number.isFinite(pt[0]) || !Number.isFinite(pt[1])) {
        group.style("display", "none").classed("is-rising", false);
        visibleLandmarkIds.delete(d.id);
        return;
      }
      const wasHidden = !visibleLandmarkIds.has(d.id);
      if (wasHidden) {
        visibleLandmarkIds.add(d.id);
        const delayMs = Math.min(riseIdx, 12) * 35;
        riseIdx += 1;
        group.select(".landmark-riser").style("animation-delay", `${delayMs}ms`);
        group.classed("is-rising", true);
      }
      group.attr("transform", `translate(${pt[0]},${pt[1]})`).style("display", null);
    });
  }

  function updateAtlasGlobeLabels() {
    if (!isAtlasMode()) return;
    if (atlasShowLandmarks) {
      atlasLayer.selectAll("text.atlas-label").style("display", "none");
      updateAtlasLandmarkPositions();
      return;
    }
    const frontCenter = [-globeRotation[0], -globeRotation[1]];
    const baseFontPx = atlasShowAllLabels ? 9.5 : 10.5;
    atlasLayer
      .selectAll("text.atlas-label")
      .style("font-size", (d) => `${d.id === atlasSelectedId ? 12 : baseFontPx}px`)
      .style("stroke-width", "3px")
      .each(function (d) {
        const el = d3.select(this);
        if (!d.labelGeoPoint) {
          el.style("display", "none");
          return;
        }
        const dist = d3.geoDistance(d.labelGeoPoint, frontCenter);
        if (dist >= Math.PI / 2 - 0.14) {
          el.style("display", "none");
          return;
        }
        const show =
          atlasShowAllLabels ||
          d.id === atlasSelectedId ||
          ((d.labelArea || 0) * globeScaleMult * globeScaleMult >= 160 &&
            (d.labelSize || 0) * globeScaleMult >= 18);
        if (!show) {
          el.style("display", "none");
          return;
        }
        const pt = globeProjection(d.labelGeoPoint);
        if (!pt || !Number.isFinite(pt[0]) || !Number.isFinite(pt[1])) {
          el.style("display", "none");
          return;
        }
        el.attr("x", pt[0]).attr("y", pt[1]).style("display", null);
      });
  }

  function renderAtlasLabels() {
    if (!isAtlasMode()) {
      visibleLandmarkIds.clear();
      atlasLayer.style("display", "none").selectAll("*").remove();
      return;
    }

    atlasLayer.style("display", null).raise();

    if (atlasShowLandmarks) {
      atlasLayer.selectAll("text.atlas-label").remove();
      const lmList = getAtlasLandmarks();
      const groups = atlasLayer
        .selectAll("g.atlas-landmark")
        .data(lmList, (d) => d.id)
        .join((enter) => {
          const g = enter.append("g").attr("class", "atlas-landmark");
          g.append("circle").attr("class", "landmark-beacon").attr("cx", 0).attr("cy", 0).attr("r", 4);
          g.append("circle").attr("class", "landmark-base").attr("cx", 0).attr("cy", 0).attr("r", 2.8);
          const riser = g.append("g").attr("class", "landmark-riser");
          riser.append("path").attr("class", "landmark-icon");
          riser.append("text").attr("class", "landmark-label").attr("x", 0).attr("y", -26);
          return g;
        });

      groups
        .attr("class", (d) => {
          const sel = d.id === atlasSelectedLandmarkId ? " is-selected" : "";
          const rising = visibleLandmarkIds.has(d.id) ? " is-rising" : "";
          return `atlas-landmark${sel}${rising}`;
        })
        .on("click", (event, d) => {
          event.stopPropagation();
          selectAtlasLandmark(d, true);
        });
      groups.select(".landmark-icon").attr("d", (d) => LANDMARK_ICON_PATHS[d.icon] || LANDMARK_ICON_PATHS.spire);
      groups.select(".landmark-label").text((d) => d.name);

      updateAtlasLandmarkPositions();
      return;
    }

    visibleLandmarkIds.clear();
    atlasLayer.selectAll("g.atlas-landmark").remove();

    const list = getAreaCountries("Atlas").filter((c) => c.labelGeoPoint);
    atlasLayer
      .selectAll("text.atlas-label")
      .data(list, (d) => d.id)
      .join("text")
      .attr("class", (d) =>
        d.id === atlasSelectedId ? "atlas-label is-selected" : "atlas-label"
      )
      .text((d) => d.displayName);

    updateAtlasGlobeLabels();
  }

  function formatPopulation(pop, year) {
    if (!Number.isFinite(pop) || pop <= 0) return "—";
    let shortStr = pop.toLocaleString();
    if (pop >= 1e9) shortStr = `${(pop / 1e9).toFixed(2)}B`;
    else if (pop >= 1e6) shortStr = `${(pop / 1e6).toFixed(2)}M`;
    else if (pop >= 1e3) shortStr = `${(pop / 1e3).toFixed(1)}K`;
    return year ? `${shortStr} (${year})` : shortStr;
  }

  function formatAreaAndDensity(areaKm2, pop) {
    if (!Number.isFinite(areaKm2) || areaKm2 <= 0) return "—";
    const areaStr = areaKm2 < 10 ? areaKm2.toFixed(1) : Math.round(areaKm2).toLocaleString();
    if (Number.isFinite(pop) && pop > 0) {
      const density = Math.round(pop / areaKm2);
      return `${areaStr} km² · ${density.toLocaleString()}/km²`;
    }
    return `${areaStr} km²`;
  }

  function renderAtlasCountryCard() {
    if (!atlasInfoCard) return;
    if (!isAtlasMode() || atlasShowLandmarks || !atlasSelectedId) {
      atlasInfoCard.hidden = true;
      return;
    }
    const sel = countries.find((c) => c.id === atlasSelectedId);
    if (!sel) {
      atlasInfoCard.hidden = true;
      return;
    }

    const facts = countryFacts[sel.name] || {};
    const popNum = Number(facts.population);
    const areaNum = Number(facts.areaKm2);

    if (atlasCardSubregion) atlasCardSubregion.textContent = facts.subregion || sel.continent;
    if (atlasCardIso) atlasCardIso.textContent = facts.iso || sel.properties?.ISO_A3 || "—";
    if (atlasCardName) atlasCardName.textContent = facts.name || sel.displayName;
    if (atlasCardOfficial) {
      const off = facts.officialName || sel.displayName;
      atlasCardOfficial.textContent = off;
      atlasCardOfficial.hidden = off === (facts.name || sel.displayName);
    }
    if (atlasCardGov) atlasCardGov.textContent = facts.government || "Sovereign State";
    if (atlasCardLeader) atlasCardLeader.textContent = facts.leaderName || "—";
    if (atlasCardPosition) atlasCardPosition.textContent = facts.leaderPosition || "Executive";

    if (atlasCardSecondaryWrap && atlasCardSecondaryVal) {
      const parts = [];
      const primaryFull = `${facts.leaderPosition || ""} ${facts.leaderName || ""}`.trim().toLowerCase();
      if (facts.headOfState && facts.headOfState.toLowerCase() !== primaryFull) {
        parts.push(`Head of State: ${facts.headOfState}`);
      }
      if (facts.headOfGov && facts.headOfGov.toLowerCase() !== primaryFull && facts.headOfGov !== facts.headOfState) {
        parts.push(`Head of Gov: ${facts.headOfGov}`);
      }
      if (parts.length > 0) {
        atlasCardSecondaryVal.textContent = parts.join(" · ");
        atlasCardSecondaryWrap.hidden = false;
      } else {
        atlasCardSecondaryWrap.hidden = true;
      }
    }

    if (atlasCardCapital) atlasCardCapital.textContent = facts.capital || "—";
    if (atlasCardPop) {
      atlasCardPop.textContent = formatPopulation(popNum, facts.popYear);
      atlasCardPop.title = Number.isFinite(popNum) ? `${popNum.toLocaleString()} inhabitants` : "";
    }
    if (atlasCardArea) atlasCardArea.textContent = formatAreaAndDensity(areaNum, popNum);
    if (atlasCardDemonym) atlasCardDemonym.textContent = facts.demonym || "—";
    if (atlasCardLangs) atlasCardLangs.textContent = facts.languages || "—";
    if (atlasCardCurrency) atlasCardCurrency.textContent = facts.currency || "—";
    if (atlasCardBorders) atlasCardBorders.textContent = facts.bordersInfo || "—";

    atlasInfoCard.hidden = false;
  }

  function selectAtlasCountry(country, shouldZoom = true) {
    if (!country) return;
    atlasSelectedId = country.id;
    if (atlasRegion !== "World" && country.continent !== atlasRegion) {
      atlasRegion = "World";
    }
    updateUI();
    if (shouldZoom) {
      zoomToTarget(country, 18);
    }
  }

  function renderAtlasSuggestions(queryText) {
    if (!atlasSuggestionsEl) return;
    const q = stripLeadingThe(normalizeName(queryText));
    if (!q) {
      atlasSuggestionsEl.hidden = true;
      atlasSuggestionsEl.innerHTML = "";
      return;
    }

    if (atlasShowLandmarks) {
      const lmMatches = ATLAS_LANDMARKS.filter(
        (lm) =>
          normalizeName(lm.name).includes(q) || normalizeName(lm.city).includes(q)
      ).slice(0, 6);

      if (!lmMatches.length) {
        atlasSuggestionsEl.hidden = true;
        atlasSuggestionsEl.innerHTML = "";
        return;
      }

      atlasSuggestionsEl.innerHTML = "";
      lmMatches.forEach((lm) => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "locate-chip";
        chip.textContent = `${lm.name} (${lm.city})`;
        chip.addEventListener("click", () => {
          if (atlasSearchInput) atlasSearchInput.value = lm.name;
          atlasSuggestionsEl.hidden = true;
          selectAtlasLandmark(lm, true);
        });
        atlasSuggestionsEl.appendChild(chip);
      });
      atlasSuggestionsEl.hidden = false;
      return;
    }

    const matches = quizCountries
      .filter((c) => {
        if (normalizeName(c.displayName).includes(q)) return true;
        for (const alias of c.acceptedNames) {
          if (alias.includes(q)) return true;
        }
        return false;
      })
      .slice(0, 6);

    if (!matches.length) {
      atlasSuggestionsEl.hidden = true;
      atlasSuggestionsEl.innerHTML = "";
      return;
    }

    atlasSuggestionsEl.innerHTML = "";
    matches.forEach((m) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "locate-chip";
      chip.textContent = `${m.displayName} (${m.continent})`;
      chip.addEventListener("click", () => {
        if (atlasSearchInput) atlasSearchInput.value = m.displayName;
        atlasSuggestionsEl.hidden = true;
        selectAtlasCountry(m, true);
      });
      atlasSuggestionsEl.appendChild(chip);
    });
    atlasSuggestionsEl.hidden = false;
  }

  const STATES_PALETTE_LIGHT = [
    "#fde68a",
    "#a7f3d0",
    "#bfdbfe",
    "#fecdd3",
    "#ddd6fe",
    "#fed7aa",
    "#99f6e4",
    "#e9d5ff",
  ];
  const STATES_PALETTE_DARK = [
    "#a16207",
    "#047857",
    "#1d4ed8",
    "#be123c",
    "#6d28d9",
    "#c2410c",
    "#0f766e",
    "#4338ca",
  ];

  function populateStatesCountrySelect() {
    if (!statesCountrySelect || !statesLoaded) return;
    const prev = statesCountryFilter || "ALL";
    statesCountrySelect.innerHTML = "";
    const allOpt = document.createElement("option");
    allOpt.value = "ALL";
    allOpt.textContent = `All Countries (${statesByCountry.size} · ${statesFeatures.length} divisions)`;
    statesCountrySelect.appendChild(allOpt);

    const names = [...statesByCountry.keys()].sort((a, b) => a.localeCompare(b));
    for (const cname of names) {
      const list = statesByCountry.get(cname) || [];
      const opt = document.createElement("option");
      opt.value = cname;
      const disp = (list[0] && list[0].properties.cd) || cname;
      opt.textContent = `${disp} (${list.length})`;
      statesCountrySelect.appendChild(opt);
    }
    statesCountrySelect.value = prev;
  }

  async function ensureStatesLoaded() {
    if (statesLoaded) return;
    if (statesLoadingPromise) return statesLoadingPromise;
    statesLoadingPromise = (async () => {
      try {
        const geo = await d3.json("assets/states.geojson?v=218");
        statesFeatures = Array.isArray(geo?.features) ? geo.features : [];
        statesByCountry = new Map();
        for (const f of statesFeatures) {
          const c = f.properties?.c;
          if (!c) continue;
          if (!statesByCountry.has(c)) statesByCountry.set(c, []);
          statesByCountry.get(c).push(f);
        }
        for (const list of statesByCountry.values()) {
          list.sort((a, b) => a.properties.n.localeCompare(b.properties.n));
        }
        statesLoaded = true;
        populateStatesCountrySelect();
        if (isStatesMode()) {
          updateUI();
        }
      } catch (err) {
        console.error("Failed to load states data:", err);
      } finally {
        statesLoadingPromise = null;
      }
    })();
    return statesLoadingPromise;
  }

  function renderStatesCanvas() {
    if (!statesCanvas || !isStatesMode()) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(width * dpr);
    const targetH = Math.round(height * dpr);
    if (statesCanvas.width !== targetW || statesCanvas.height !== targetH) {
      statesCanvas.width = targetW;
      statesCanvas.height = targetH;
    }
    const ctx = statesCanvas.getContext("2d");
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    if (!statesLoaded || !statesFeatures.length) return;

    const isDark = document.documentElement.dataset.theme === "dark";
    const palette = isDark ? STATES_PALETTE_DARK : STATES_PALETTE_LIGHT;
    const canvasPath = d3.geoPath(globeProjection, ctx);

    ctx.save();
    ctx.beginPath();
    canvasPath({ type: "Sphere" });
    ctx.clip();

    const hasCountryFocus = statesCountryFilter !== "ALL";
    const borderColor = isDark ? "rgba(148, 163, 184, 0.34)" : "rgba(51, 65, 85, 0.32)";
    const activeBorderColor = isDark ? "rgba(226, 232, 240, 0.72)" : "rgba(15, 23, 42, 0.65)";

    // Draw background states (either all countries or dimmed non-selected countries)
    ctx.lineWidth = hasCountryFocus ? 0.45 : 0.6;
    ctx.strokeStyle = borderColor;
    ctx.globalAlpha = hasCountryFocus ? 0.24 : 0.92;
    for (const f of statesFeatures) {
      const p = f.properties;
      if (hasCountryFocus && p.c === statesCountryFilter) continue;
      ctx.fillStyle = palette[p.clr % 8];
      ctx.beginPath();
      canvasPath(f);
      ctx.fill();
      ctx.stroke();
    }

    // Draw active country's states crisply on top
    if (hasCountryFocus) {
      const activeList = statesByCountry.get(statesCountryFilter) || [];
      ctx.globalAlpha = 1;
      ctx.lineWidth = 1.05;
      ctx.strokeStyle = activeBorderColor;
      for (const f of activeList) {
        const p = f.properties;
        if (p.id === statesSelectedId) continue;
        ctx.fillStyle = palette[p.clr % 8];
        ctx.beginPath();
        canvasPath(f);
        ctx.fill();
        ctx.stroke();
      }

      const countryObj = countries.find((c) => c.name === statesCountryFilter);
      if (countryObj) {
        ctx.strokeStyle = isDark ? "rgba(255, 255, 255, 0.75)" : "rgba(15, 23, 42, 0.78)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        canvasPath(countryObj);
        ctx.stroke();
      }
    }

    // Draw highlighted selected state cleanly on top
    if (statesSelectedId) {
      const sel = statesFeatures.find((s) => s.properties.id === statesSelectedId);
      if (sel) {
        ctx.globalAlpha = 1;
        ctx.fillStyle = isDark ? "#f59e0b" : "#fbbf24";
        ctx.strokeStyle = isDark ? "#fef08a" : "#b45309";
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        canvasPath(sel);
        ctx.fill();
        ctx.stroke();
      }
    }

    // Draw state labels cleanly on front hemisphere
    if (statesShowLabels) {
      const frontCenter = [-globeRotation[0], -globeRotation[1]];
      let labelPool = [];
      if (hasCountryFocus) {
        labelPool = statesByCountry.get(statesCountryFilter) || [];
      } else if (globeScaleMult >= 1.9) {
        labelPool = statesFeatures.filter((_, idx) => idx % 2 === 0 || (statesSelectedId && statesFeatures[idx].properties.id === statesSelectedId));
      } else if (statesSelectedId) {
        const sel = statesFeatures.find((s) => s.properties.id === statesSelectedId);
        if (sel) labelPool = [sel];
      }

      if (labelPool.length) {
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.lineJoin = "round";
        const placedBoxes = [];

        // Prioritize selected state first so its name never gets skipped
        const ordered = [...labelPool].sort((a, b) => {
          if (a.properties.id === statesSelectedId) return -1;
          if (b.properties.id === statesSelectedId) return 1;
          return (b.properties.area || 0) - (a.properties.area || 0);
        });

        for (const f of ordered) {
          const p = f.properties;
          const coords = [p.lon, p.lat];
          if (!Number.isFinite(coords[0]) || !Number.isFinite(coords[1])) continue;
          if (d3.geoDistance(coords, frontCenter) >= Math.PI / 2 - 0.14) continue;
          const pt = globeProjection(coords);
          if (!pt || !Number.isFinite(pt[0]) || !Number.isFinite(pt[1])) continue;

          const isSel = p.id === statesSelectedId;
          const fontSize = isSel ? 12 : globeScaleMult > 3 ? 10.5 : 9.5;
          ctx.font = `${isSel ? "800" : "700"} ${fontSize}px ${getComputedStyle(document.documentElement).getPropertyValue("--font-family") || "sans-serif"}`;
          const tw = ctx.measureText(p.n).width + 6;
          const th = fontSize + 4;
          const box = [pt[0] - tw / 2, pt[1] - th / 2, pt[0] + tw / 2, pt[1] + th / 2];

          if (!isSel) {
            const overlaps = placedBoxes.some(
              (b) => !(box[2] < b[0] || box[0] > b[2] || box[3] < b[1] || box[1] > b[3])
            );
            if (overlaps) continue;
          }
          placedBoxes.push(box);

          ctx.lineWidth = 3;
          ctx.strokeStyle = isDark ? "rgba(11, 18, 32, 0.92)" : "rgba(255, 255, 255, 0.94)";
          ctx.fillStyle = isSel
            ? isDark
              ? "#fde68a"
              : "#92400e"
            : isDark
              ? "#f1f5f9"
              : "#0f172a";
          ctx.strokeText(p.n, pt[0], pt[1]);
          ctx.fillText(p.n, pt[0], pt[1]);
        }
      }
    }

    ctx.restore();
  }

  function renderStateInfoCard() {
    if (!stateInfoCard) return;
    if (!isStatesMode() || !statesLoaded || (statesCountryFilter === "ALL" && !statesSelectedId)) {
      stateInfoCard.hidden = true;
      return;
    }

    const selState = statesSelectedId
      ? statesFeatures.find((s) => s.properties.id === statesSelectedId)
      : null;
    const countryName = selState ? selState.properties.c : statesCountryFilter;
    const siblings = statesByCountry.get(countryName) || [];
    const activeState = selState || siblings[0];
    if (!activeState) {
      stateInfoCard.hidden = true;
      return;
    }

    const p = activeState.properties;
    if (stateCardType) stateCardType.textContent = p.t || "Division";
    if (stateCardCode) stateCardCode.textContent = p.code || p.iso || "—";
    if (stateCardName) stateCardName.textContent = p.n;
    if (stateCardCountry) {
      stateCardCountry.textContent = p.reg ? `${p.cd} · ${p.reg}` : `${p.cd} · ${p.cont}`;
    }
    if (stateCardCount) {
      stateCardCount.textContent = `${siblings.length} division${siblings.length === 1 ? "" : "s"}`;
    }
    if (stateCardArea) {
      stateCardArea.textContent = p.area ? `${Math.round(p.area).toLocaleString()} km²` : "—";
    }
    if (stateSiblingsHeading) {
      stateSiblingsHeading.textContent = `Divisions in ${p.cd} (${siblings.length})`;
    }
    if (stateSiblingsList) {
      stateSiblingsList.innerHTML = "";
      for (const s of siblings) {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = `state-sibling-chip${s.properties.id === activeState.properties.id ? " active" : ""}`;
        chip.textContent = s.properties.n;
        chip.addEventListener("click", () => {
          selectStateFeature(s, countryName, true);
        });
        stateSiblingsList.appendChild(chip);
      }
    }

    stateInfoCard.hidden = false;
  }

  function selectStateFeature(stateFeat, countryName, shouldZoom = true) {
    if (countryName) {
      statesCountryFilter = countryName;
    } else if (stateFeat) {
      statesCountryFilter = stateFeat.properties.c;
    }
    statesSelectedId = stateFeat ? stateFeat.properties.id : null;
    updateUI();
    if (shouldZoom) {
      if (stateFeat && Number.isFinite(stateFeat.properties.lon) && Number.isFinite(stateFeat.properties.lat)) {
        const cObj = countries.find((c) => c.name === statesCountryFilter);
        let targetScale = 3.2;
        if (cObj) {
          const focusFeat = getPrimaryPolygon(cObj);
          const [[x0, y0], [x1, y1]] = pathGenerator.bounds(focusFeat);
          const boxW = Math.max(4, x1 - x0);
          const boxH = Math.max(4, y1 - y0);
          targetScale = Math.min(6.5, Math.max(2.2, Math.min(180 / boxW, 180 / boxH)));
        }
        animateGlobeTo(stateFeat.properties.lon, stateFeat.properties.lat, targetScale);
      } else if (statesCountryFilter !== "ALL") {
        const cObj = countries.find((c) => c.name === statesCountryFilter);
        if (cObj) zoomToTarget(cObj, 16);
      }
    }
  }

  function findStateAtEvent(event, countryNameHint = null) {
    if (!statesLoaded || !isStatesMode()) return null;
    const pt = d3.pointer(event, svg.node());
    const lonLat = globeProjection.invert(pt);
    if (!lonLat || !Number.isFinite(lonLat[0]) || !Number.isFinite(lonLat[1])) return null;

    if (countryNameHint && statesByCountry.has(countryNameHint)) {
      const list = statesByCountry.get(countryNameHint);
      for (const f of list) {
        if (d3.geoContains(f, lonLat)) return f;
      }
      // Nearest centroid inside same country as fallback for simplified borders
      let nearest = list[0];
      let bestDist = Infinity;
      for (const f of list) {
        const d = d3.geoDistance([f.properties.lon, f.properties.lat], lonLat);
        if (d < bestDist) {
          bestDist = d;
          nearest = f;
        }
      }
      return nearest || null;
    }

    for (const f of statesFeatures) {
      if (d3.geoContains(f, lonLat)) return f;
    }
    return null;
  }

  function renderStatesSuggestions(queryText) {
    if (!statesSuggestionsEl || !statesLoaded) return;
    const q = stripLeadingThe(normalizeName(queryText));
    if (!q) {
      statesSuggestionsEl.hidden = true;
      statesSuggestionsEl.innerHTML = "";
      return;
    }

    const countryMatches = quizCountries
      .filter((c) => normalizeName(c.displayName).includes(q) && statesByCountry.has(c.name))
      .slice(0, 3)
      .map((c) => ({ kind: "country", country: c }));

    const stateMatches = statesFeatures
      .filter(
        (s) =>
          normalizeName(s.properties.n).includes(q) ||
          (s.properties.code && s.properties.code.toLowerCase().includes(q))
      )
      .slice(0, 6)
      .map((s) => ({ kind: "state", state: s }));

    const items = [...stateMatches, ...countryMatches].slice(0, 7);
    if (!items.length) {
      statesSuggestionsEl.hidden = true;
      statesSuggestionsEl.innerHTML = "";
      return;
    }

    statesSuggestionsEl.innerHTML = "";
    for (const item of items) {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "locate-chip";
      if (item.kind === "country") {
        const cnt = (statesByCountry.get(item.country.name) || []).length;
        chip.textContent = `${item.country.displayName} (All ${cnt} divisions)`;
        chip.addEventListener("click", () => {
          if (statesSearchInput) statesSearchInput.value = item.country.displayName;
          statesSuggestionsEl.hidden = true;
          const list = statesByCountry.get(item.country.name) || [];
          selectStateFeature(list[0] || null, item.country.name, true);
        });
      } else {
        const sp = item.state.properties;
        chip.textContent = `${sp.n} · ${sp.cd}`;
        chip.addEventListener("click", () => {
          if (statesSearchInput) statesSearchInput.value = sp.n;
          statesSuggestionsEl.hidden = true;
          selectStateFeature(item.state, sp.c, true);
        });
      }
      statesSuggestionsEl.appendChild(chip);
    }
    statesSuggestionsEl.hidden = false;
  }

  function updateUI() {
    saveCurrentUserData();
    const areaCountries = getAreaCountries(currentArea);
    const solved = getSolvedSet();
    const revealed = getRevealedSet();
    const solvedCount = solved.size;
    const revealedCount = revealed.size;
    const totalCount = areaCountries.length;
    const remainingCount = getRemainingCountries(currentArea).length;
    const allDone = totalCount > 0 && remainingCount === 0;
    const locateEmptyMissed = isLocateMode() && locateRegion === "Missed" && totalCount === 0;
    const activeCont = getActiveContinent();

    solvedCountEl.textContent = String(solvedCount);
    totalCountEl.textContent = String(totalCount);

    countriesGroup
      .selectAll("path.country")
      .attr("class", (d) => {
        const inArea = d.quizEligible && (isGlobalArea() || d.continent === activeCont);
        if (!inArea) return "country out-of-area";
        if (solved.has(d.id)) return "country in-area solved";
        if (revealed.has(d.id)) return "country in-area revealed";
        if (!isLocateMode() && d.id === targetCountryId) return "country in-area target";
        return "country in-area";
      });

    if (isLocateMode()) {
      countriesGroup
        .selectAll("path.country")
        .filter((d) => revealed.has(d.id) || solved.has(d.id))
        .raise();
    } else if (isAtlasMode() && atlasSelectedId) {
      countriesGroup
        .selectAll("path.country")
        .filter((d) => d.id === atlasSelectedId)
        .raise();
    } else if (!isUpscMode() && targetCountryId) {
      countriesGroup
        .selectAll("path.country")
        .filter((d) => d.id === targetCountryId)
        .raise();
    }

    if (guessDock) {
      guessDock.classList.toggle("is-upsc", isUpscMode());
      guessDock.classList.toggle("is-atlas", isAtlasMode() || isStatesMode());
    }
    if (upscCard) upscCard.hidden = !isUpscMode();
    if (upscPanel) upscPanel.hidden = !isUpscMode();
    if (atlasPanel) atlasPanel.hidden = !isAtlasMode();
    if (atlasInfoCard && !isAtlasMode()) atlasInfoCard.hidden = true;
    if (statesPanel) statesPanel.hidden = !isStatesMode();
    if (statesCanvas) statesCanvas.hidden = !isStatesMode();
    if (stateInfoCard && !isStatesMode()) stateInfoCard.hidden = true;
    if (guessForm) guessForm.hidden = isLocateMode() || isUpscMode() || isAtlasMode() || isStatesMode();
    if (guessHeader) guessHeader.hidden = isUpscMode() || isAtlasMode() || isStatesMode();
    if (feedbackEl) feedbackEl.hidden = isUpscMode() || isAtlasMode() || isStatesMode();
    if (locatePanel) locatePanel.hidden = !isLocateMode();
    if (zoomTargetBtn) zoomTargetBtn.hidden = isLocateMode() || isUpscMode() || isAtlasMode() || isStatesMode();

    if (isStatesMode()) {
      const activeList =
        statesCountryFilter !== "ALL" ? statesByCountry.get(statesCountryFilter) || [] : statesFeatures;
      solvedCountEl.textContent = String(activeList.length);
      totalCountEl.textContent = String(statesFeatures.length || 4383);
      countriesGroup
        .selectAll("path.country")
        .attr("class", (d) => {
          if (!d.quizEligible) return "country out-of-area";
          if (statesCountryFilter !== "ALL" && d.name === statesCountryFilter) {
            return "country in-area";
          }
          return "country in-area";
        });
      if (statesCountrySelect) {
        statesCountrySelect.value = statesCountryFilter;
      }
      if (statesAllBtn) {
        statesAllBtn.classList.toggle("active", statesCountryFilter === "ALL");
      }
      if (statesLabelsToggleBtn) {
        statesLabelsToggleBtn.classList.toggle("active", statesShowLabels);
        statesLabelsToggleBtn.setAttribute("aria-pressed", String(statesShowLabels));
      }
      if (statesSelectedPill) {
        if (!statesLoaded) {
          statesSelectedPill.textContent = "Loading global states...";
        } else {
          const selSt = statesSelectedId
            ? statesFeatures.find((s) => s.properties.id === statesSelectedId)
            : null;
          if (selSt) {
            statesSelectedPill.textContent = `${selSt.properties.n} · ${selSt.properties.cd}`;
          } else if (statesCountryFilter !== "ALL") {
            const cnt = (statesByCountry.get(statesCountryFilter) || []).length;
            statesSelectedPill.textContent = `${statesCountryFilter} · ${cnt} division${cnt === 1 ? "" : "s"}`;
          } else {
            statesSelectedPill.textContent = `195 countries · ${statesFeatures.length} divisions`;
          }
        }
      }
      renderStateInfoCard();
      renderStatesCanvas();
      return;
    }

    if (isAtlasMode()) {
      solvedCountEl.textContent = atlasShowLandmarks
        ? String(getAtlasLandmarks().length)
        : String(totalCount);
      totalCountEl.textContent = atlasShowLandmarks
        ? String(ATLAS_LANDMARKS.length)
        : String(quizCountries.length);
      countriesGroup
        .selectAll("path.country")
        .attr("class", (d) => {
          const inArea = d.quizEligible && (atlasRegion === "World" || d.continent === atlasRegion);
          if (!inArea) return "country out-of-area";
          if (atlasShowLandmarks) return "country in-area";
          const colorCls = `atlas-colored atlas-c${d.atlasColorIdx}`;
          if (d.id === atlasSelectedId) return `country in-area ${colorCls} target`;
          return `country in-area ${colorCls}`;
        });
      atlasChipButtons.forEach((chip) => {
        chip.classList.toggle("active", chip.dataset.atlasRegion === atlasRegion);
      });
      if (atlasLandmarksToggleBtn) {
        atlasLandmarksToggleBtn.classList.toggle("active", atlasShowLandmarks);
        atlasLandmarksToggleBtn.setAttribute("aria-pressed", String(atlasShowLandmarks));
      }
      if (atlasLabelsToggleBtn) {
        atlasLabelsToggleBtn.disabled = atlasShowLandmarks;
        atlasLabelsToggleBtn.classList.toggle("active", !atlasShowLandmarks && atlasShowAllLabels);
        atlasLabelsToggleBtn.setAttribute("aria-pressed", String(!atlasShowLandmarks && atlasShowAllLabels));
      }
      if (atlasSearchInput) {
        atlasSearchInput.placeholder = atlasShowLandmarks
          ? "Search famous buildings or monuments..."
          : "Search country to locate & learn...";
      }
      if (atlasSelectedPill) {
        if (atlasShowLandmarks) {
          const lm = atlasSelectedLandmarkId
            ? ATLAS_LANDMARKS.find((item) => item.id === atlasSelectedLandmarkId)
            : null;
          atlasSelectedPill.textContent = lm
            ? `${lm.name} · ${lm.city} (${lm.era})`
            : `${getAtlasLandmarks().length} famous buildings`;
        } else {
          const sel = atlasSelectedId ? countries.find((c) => c.id === atlasSelectedId) : null;
          atlasSelectedPill.textContent = sel
            ? `${sel.displayName} · ${sel.continent}`
            : "Click any country";
        }
      }
      renderAtlasLabels();
      renderAtlasCountryCard();
      return;
    }

    if (isUpscMode()) {
      countriesGroup
        .selectAll("path.country")
        .attr("class", (d) =>
          d.name === "India" ? "country in-area" : "country out-of-area"
        );
      renderUpscUI(true);
      return;
    }

    if (isLocateMode()) {
      locateChipButtons.forEach((chip) => {
        chip.classList.toggle("active", chip.dataset.region === locateRegion);
      });
      updateMissedBadge();
      if (promptHintEl) {
        promptHintEl.textContent = "Click the matching country on the map";
      }

      if (locateEmptyMissed) {
        promptTextEl.textContent = "Missed countries review";
        locateTargetNameEl.textContent = "No missed countries yet";
        locateHintBtn.disabled = true;
        locateSolutionBtn.disabled = true;
        locateNextBtn.disabled = true;
        setFeedback("complete", "Play any section—countries you miss or hint appear here.");
      } else if (allDone && !locateAwaitNext) {
        promptTextEl.textContent = "Locate complete!";
        locateTargetNameEl.textContent =
          locateRegion === "Missed" ? "All missed reviewed!" : `${locateRegion} complete!`;
        locateHintBtn.disabled = true;
        locateSolutionBtn.disabled = true;
        locateNextBtn.disabled = true;
        const label = locateRegion === "Missed" ? "Missed" : locateRegion === "World" ? "World" : locateRegion;
        const summary =
          revealedCount > 0
            ? `Done in ${label}! ${solvedCount} right, ${revealedCount} solution${revealedCount === 1 ? "" : "s"} shown.`
            : `You found all ${totalCount} countries in ${label}!`;
        setFeedback("complete", summary);
      } else {
        const target = countries.find((c) => c.id === targetCountryId);
        promptTextEl.textContent = locateAwaitNext ? "Location shown on map" : "Find on the map";
        locateTargetNameEl.textContent = target ? target.displayName : "—";
        locateHintBtn.disabled = locateAwaitNext || !target;
        locateSolutionBtn.disabled = locateAwaitNext || !target;
        locateNextBtn.disabled = !locateAwaitNext && remainingCount <= 1;
        locateNextBtn.textContent = locateAwaitNext ? "Next" : "Skip";
      }
      return;
    }

    if (promptHintEl) {
      promptHintEl.textContent = isGlobeMode()
        ? "Drag to spin the globe or click any country"
        : "Click any country on the map to switch";
    }

    if (allDone) {
      promptTextEl.textContent = `${currentArea} complete!`;
      countryInput.value = "";
      countryInput.disabled = true;
      checkBtn.disabled = true;
      hintBtn.disabled = true;
      solutionBtn.disabled = true;
      skipBtn.disabled = true;
      const summary =
        revealedCount > 0
          ? `Done in ${currentArea}! ${solvedCount} right, ${revealedCount} solution${revealedCount === 1 ? "" : "s"} shown.`
          : `You filled all ${totalCount} countries in ${currentArea}!`;
      setFeedback("complete", summary);
    } else {
      promptTextEl.textContent = "Type the highlighted country's name";
      countryInput.disabled = false;
      checkBtn.disabled = false;
      hintBtn.disabled = false;
      solutionBtn.disabled = false;
      skipBtn.disabled = remainingCount <= 1;
    }
  }

  function selectArea(area) {
    const wasGlobe = isGlobeView();
    currentArea = area;
    locateAwaitNext = false;
    for (const btn of areaButtons) {
      btn.classList.toggle("active", btn.dataset.area === area);
    }

    setFeedback("", "");
    countryInput.value = "";
    hintStep = 0;

    if (!isUpscMode()) {
      stopUpscPlayback();
      upscLastScope = null;
      historyLayer.style("display", "none").selectAll("*").remove();
    }
    if (!isAtlasMode()) {
      atlasLayer.style("display", "none").selectAll("*").remove();
    }
    if (isStatesMode()) {
      ensureStatesLoaded();
    }

    if (isGlobeView()) {
      svg.interrupt();
      mapLayer.attr("transform", null);
      if (mapStage) mapStage.dataset.view = "globe";
      globeSpherePath.style("display", null);
    } else {
      stopGlobeLoop();
      if (mapStage) mapStage.dataset.view = "flat";
      globeSpherePath.style("display", "none");
      if (wasGlobe) {
        setupProjectionAndPaths();
      }
    }
    updateSpinButton();

    if (!isUpscMode() && !isAtlasMode() && !isStatesMode()) {
      const remaining = getRemainingCountries(area);
      if (remaining.length > 0) {
        pickNextTarget();
      } else {
        targetCountryId = null;
      }
    }

    updateUI();
    fitAreaView(area, true);
    if (!isLocateMode() && !isUpscMode() && !isAtlasMode() && !isStatesMode() && !countryInput.disabled) {
      countryInput.focus();
    }
  }

  function flashWrongOnCountry(countryId, shakeInput = false) {
    if (wrongFlashTimer) {
      clearTimeout(wrongFlashTimer);
    }

    const targetPath = countriesGroup
      .selectAll("path.country")
      .filter((d) => d.id === countryId);

    targetPath.classed("wrong-flash", true);
    if (shakeInput) {
      countryInput.classList.remove("shake");
      void countryInput.offsetWidth;
      countryInput.classList.add("shake");
    }

    wrongFlashTimer = setTimeout(() => {
      targetPath.classed("wrong-flash", false);
      if (shakeInput) countryInput.classList.remove("shake");
    }, 550);
  }

  function flashWrongOnTarget() {
    flashWrongOnCountry(targetCountryId, true);
  }

  function handleGuessSubmit(event) {
    event.preventDefault();
    if (!targetCountryId) return;

    const rawGuess = countryInput.value.trim();
    if (!rawGuess) {
      countryInput.focus();
      return;
    }

    const target = countries.find((c) => c.id === targetCountryId);
    if (!target) return;

    const normalizedGuess = stripLeadingThe(normalizeName(rawGuess));
    const isRight = normalizedGuess.length > 0 && target.acceptedNames.has(normalizedGuess);

    if (isRight) {
      getSolvedSet().add(target.id);
      setFeedback("right", `Right — ${target.displayName}`);
      countryInput.value = "";
      pickNextTarget();
      updateUI();
      if (!countryInput.disabled) {
        countryInput.focus();
      }
    } else {
      recordMissed(target);
      setFeedback("wrong", "Wrong — try again");
      flashWrongOnTarget();
      countryInput.focus();
      countryInput.select();
    }
  }

  function handleLocateClick(d) {
    if (locateAwaitNext || !targetCountryId) return;
    const target = countries.find((c) => c.id === targetCountryId);
    if (!target) return;

    if (d.id === target.id) {
      getSolvedSet().add(target.id);
      if (locateRegion === "Missed") {
        clearMissed(target);
      }
      setFeedback("right", `Right — ${target.displayName}`);
      pickNextTarget();
      updateUI();
    } else {
      recordMissed(target);
      setFeedback("wrong", `Wrong — you clicked ${d.displayName}`);
      flashWrongOnCountry(d.id, false);
    }
  }

  function handleCountryClick(event, d) {
    if (event.defaultPrevented) return;
    if (isUpscMode()) return;
    if (!d.quizEligible) return;
    const activeCont = getActiveContinent();
    const inArea = isGlobalArea() || d.continent === activeCont;
    if (!inArea) return;

    if (isStatesMode()) {
      ensureStatesLoaded().then(() => {
        const hit = findStateAtEvent(event, d.name);
        const list = statesByCountry.get(d.name) || [];
        selectStateFeature(hit || list[0] || null, d.name, true);
      });
      return;
    }

    if (isAtlasMode()) {
      if (atlasShowLandmarks) {
        const lm = ATLAS_LANDMARKS.find((item) => item.countryName === d.name);
        if (lm) selectAtlasLandmark(lm, true);
        return;
      }
      selectAtlasCountry(d, false);
      return;
    }

    const solved = getSolvedSet();
    const revealed = getRevealedSet();
    if (solved.has(d.id) || revealed.has(d.id)) return;

    if (isLocateMode()) {
      handleLocateClick(d);
      return;
    }

    targetCountryId = d.id;
    hintStep = 0;
    setFeedback("", "");
    updateUI();
    countryInput.focus();
  }

  function handleCountryMove(event, d) {
    if (isUpscMode() || !d.quizEligible || (isAtlasMode() && atlasShowLandmarks)) {
      tooltipEl.hidden = true;
      return;
    }
    if (isStatesMode()) {
      const rect = mapContainer.getBoundingClientRect();
      const hit = findStateAtEvent(event, d.name);
      tooltipEl.textContent = hit
        ? `${hit.properties.n} · ${hit.properties.cd} (${hit.properties.t})`
        : d.displayName;
      tooltipEl.style.left = `${event.clientX - rect.left}px`;
      tooltipEl.style.top = `${event.clientY - rect.top}px`;
      tooltipEl.hidden = false;
      return;
    }
    const solved = getSolvedSet();
    const revealed = getRevealedSet();
    const activeCont = getActiveContinent();
    const inArea = isGlobalArea() || d.continent === activeCont;
    if (!inArea || (!isAtlasMode() && !solved.has(d.id) && !revealed.has(d.id))) {
      tooltipEl.hidden = true;
      return;
    }

    const rect = mapContainer.getBoundingClientRect();
    tooltipEl.textContent = d.displayName;
    tooltipEl.style.left = `${event.clientX - rect.left}px`;
    tooltipEl.style.top = `${event.clientY - rect.top}px`;
    tooltipEl.hidden = false;
  }

  function initZoom() {
    zoomBehavior = d3
      .zoom()
      .filter((event) => !isGlobeView() && (!event.ctrlKey || event.type === "wheel") && !event.button)
      .scaleExtent([0.85, 80])
      .on("zoom", (event) => {
        if (isGlobeView()) return;
        flatZoomK = event.transform.k;
        mapLayer.attr("transform", event.transform);
        if (isUpscMode()) {
          rescaleHistoryLayer();
        }
      });

    const dragBehavior = d3
      .drag()
      .filter((event) => isGlobeView() && !event.button)
      .on("start", () => {
        stopGlobeTween();
        if (globeSpinning) {
          setGlobeSpinning(false);
        }
      })
      .on("drag", (event) => {
        const sens = 60 / (globeBaseRadius * globeScaleMult);
        globeRotation = [
          globeRotation[0] + event.dx * sens,
          Math.max(-82, Math.min(82, globeRotation[1] - event.dy * sens)),
          0,
        ];
        renderGlobeFrame();
      });

    svg.call(zoomBehavior);
    svg.call(dragBehavior);

    svg.node().addEventListener(
      "wheel",
      (event) => {
        if (!isGlobeView()) return;
        event.preventDefault();
        stopGlobeTween();
        const factor = Math.pow(1.0018, -event.deltaY);
        globeScaleMult = Math.max(0.85, Math.min(12, globeScaleMult * factor));
        renderGlobeFrame();
      },
      { passive: false }
    );
  }

  function renderMap() {
    countriesGroup
      .selectAll("path.country")
      .data(countries, (d) => d.id)
      .join("path")
      .attr("class", "country")
      .attr("d", pathGenerator)
      .on("click", handleCountryClick)
      .on("mousemove", handleCountryMove)
      .on("mouseleave", () => {
        tooltipEl.hidden = true;
      });
  }

  async function init() {
    loadMissedNames();
    updateMissedBadge();
    initZoom();

    try {
      const [geojson, factsData] = await Promise.all([
        d3.json("assets/countries.geojson?v=208"),
        d3.json("assets/country-facts.json?v=211").catch(() => ({})),
      ]);
      countryFacts = factsData && typeof factsData === "object" ? factsData : {};
      countries = geojson.features
        .filter((f) => !EXCLUDED_CONTINENTS.has(f.properties.CONTINENT))
        .map((f, index) => {
          const props = f.properties;
          const nameStr = props.NAME || "";
          let hash = index * 5;
          for (let i = 0; i < nameStr.length; i++) {
            hash = (hash + nameStr.charCodeAt(i) * (i + 3)) % 997;
          }
          return {
            type: "Feature",
            id: `${props.ISO_A3 || "X"}-${index}-${props.NAME}`,
            name: props.NAME,
            geometry: f.geometry,
            globeFeature: {
              type: "Feature",
              geometry: simplifyGeometryForGlobe(f.geometry, 0.08),
            },
            properties: props,
            displayName: props.DISPLAY_NAME || props.NAME || props.ADMIN,
            continent: props.CONTINENT,
            quizEligible: props.QUIZ !== false,
            atlasColorIdx: hash % 8,
            acceptedNames: buildAcceptedNames(props),
          };
        });
      quizCountries = countries.filter((c) => c.quizEligible);

      setupProjectionAndPaths();
      renderMap();
      await loadMeAndPublicState();
      populateAdminFocusSelect();
      renderAdminBroadcastBanner();
      selectArea("World");
      fitAreaView("World", false);
      setTimeout(() => ensureStatesLoaded(), 800);
    } catch (err) {
      console.error("Failed to load map data:", err);
      setFeedback("wrong", "Could not load map data.");
    }
  }

  areaButtons.forEach((btn) => {
    btn.addEventListener("click", () => selectArea(btn.dataset.area));
  });

  guessForm.addEventListener("submit", handleGuessSubmit);

  hintBtn.addEventListener("click", () => {
    if (!targetCountryId) return;
    const target = countries.find((c) => c.id === targetCountryId);
    if (!target) return;
    recordMissed(target);
    hintStep += 1;
    setFeedback("hint", buildHintText(target.displayName, hintStep));
    countryInput.focus();
  });

  solutionBtn.addEventListener("click", () => {
    if (!targetCountryId) return;
    const target = countries.find((c) => c.id === targetCountryId);
    if (!target) return;

    recordMissed(target);
    getRevealedSet().add(target.id);
    setFeedback("solution", `Solution: ${target.displayName}`);
    countryInput.value = "";
    pickNextTarget();
    updateUI();
    if (!countryInput.disabled) {
      countryInput.focus();
    }
  });

  skipBtn.addEventListener("click", () => {
    if (!targetCountryId) return;
    const prevId = targetCountryId;
    pickNextTarget(prevId);
    setFeedback("", "");
    countryInput.value = "";
    updateUI();
    countryInput.focus();
  });

  locateChipButtons.forEach((chip) => {
    chip.addEventListener("click", () => {
      locateRegion = chip.dataset.region;
      locateAwaitNext = false;
      hintStep = 0;
      setFeedback("", "");
      const remaining = getRemainingCountries("Locate");
      if (remaining.length > 0) {
        pickNextTarget();
      } else {
        targetCountryId = null;
      }
      updateUI();
      fitAreaView("Locate", true);
    });
  });

  locateHintBtn.addEventListener("click", () => {
    if (locateAwaitNext || !targetCountryId) return;
    const target = countries.find((c) => c.id === targetCountryId);
    if (!target) return;
    recordMissed(target);
    hintStep += 1;
    const compassHint = buildLocateCompassHint(target);
    if (hintStep >= 2) {
      zoomToTarget(target, 4.2);
      setFeedback("hint", `${compassHint} (zoomed near region)`);
    } else {
      setFeedback("hint", compassHint);
    }
  });

  locateSolutionBtn.addEventListener("click", () => {
    if (locateAwaitNext || !targetCountryId) return;
    const target = countries.find((c) => c.id === targetCountryId);
    if (!target) return;

    recordMissed(target);
    getRevealedSet().add(target.id);
    locateAwaitNext = true;
    setFeedback("solution", `Solution: ${target.displayName} (shown on map)`);
    updateUI();
    zoomToTarget(target, 16);
  });

  locateNextBtn.addEventListener("click", () => {
    const wasAwait = locateAwaitNext;
    const prevId = targetCountryId;
    locateAwaitNext = false;
    setFeedback("", "");
    pickNextTarget(wasAwait ? null : prevId);
    updateUI();
    if (wasAwait) {
      fitAreaView("Locate", true);
    }
  });

  upscModeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      stopUpscPlayback();
      upscMode = btn.dataset.upscMode === "quiz" ? "quiz" : "timeline";
      if (upscMode === "quiz") {
        generateUpscQuestion();
      } else {
        upscLastScope = null;
      }
      renderUpscUI(true);
    });
  });

  upscEraButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      stopUpscPlayback();
      upscEra = btn.dataset.era || "all";
      upscIndex = 0;
      upscLastScope = null;
      if (upscMode === "quiz") {
        generateUpscQuestion();
      }
      renderUpscUI(true);
    });
  });

  upscQuizFilterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      upscQuizFilter = btn.dataset.quizFilter || "mixed";
      upscEraButtons.forEach((b) => b.classList.toggle("active", b.dataset.era === upscEra));
      generateUpscQuestion();
      renderUpscUI(false);
    });
  });

  if (upscPrevBtn) {
    upscPrevBtn.addEventListener("click", () => {
      stopUpscPlayback();
      if (upscIndex > 0) {
        upscIndex -= 1;
        renderUpscUI(true);
      }
    });
  }

  if (upscNextBtn) {
    upscNextBtn.addEventListener("click", () => {
      stopUpscPlayback();
      const list = getUpscEvents();
      if (upscIndex < list.length - 1) {
        upscIndex += 1;
        renderUpscUI(true);
      }
    });
  }

  if (upscPlayBtn) {
    upscPlayBtn.addEventListener("click", () => {
      if (!isUpscMode() || upscMode !== "timeline") return;
      const list = getUpscEvents();
      if (upscPlaying) {
        stopUpscPlayback();
      } else {
        if (upscIndex >= list.length - 1) {
          upscIndex = 0;
          upscLastScope = null;
          renderUpscUI(true);
        }
        upscPlaying = true;
        upscPlayBtn.textContent = "Pause";
        scheduleUpscNext();
      }
    });
  }

  if (upscSpeedBtn) {
    upscSpeedBtn.addEventListener("click", () => {
      upscSpeed = upscSpeed === 1 ? 2 : upscSpeed === 2 ? 3 : 1;
      upscSpeedBtn.textContent = `${upscSpeed}x`;
      if (upscPlaying) {
        scheduleUpscNext();
      }
    });
  }

  if (upscScrubber) {
    upscScrubber.addEventListener("input", () => {
      stopUpscPlayback();
      upscIndex = parseInt(upscScrubber.value, 10) || 0;
      renderUpscUI(true);
    });
  }

  if (upscQuizCheckBtn) {
    upscQuizCheckBtn.addEventListener("click", () => {
      if (!upscCurrentQuestion || upscCurrentQuestion.kind !== "chronology" || upscQuizAnswered) {
        return;
      }
      if (upscOrderSelection.length !== 4) return;
      upscQuizAnswered = true;
      upscQuizTotal += 1;
      const isCorrect = upscCurrentQuestion.correctIds.every(
        (id, idx) => upscOrderSelection[idx] === id
      );
      if (isCorrect) {
        upscQuizRight += 1;
        upscQuizFeedbackEl.className = "feedback right";
        upscQuizFeedbackEl.textContent = "Right — Exact chronological order!";
      } else {
        const orderStr = upscCurrentQuestion.correctIds
          .map((id) => {
            const ev = upscCurrentQuestion.options.find((o) => o.id === id);
            return ev ? `${ev.year} (${ev.title.split(" ")[0]})` : "";
          })
          .join(" → ");
        upscQuizFeedbackEl.className = "feedback wrong";
        upscQuizFeedbackEl.textContent = `Wrong — Order: ${orderStr}`;
      }
      renderUpscQuizUI();
    });
  }

  if (upscQuizNextBtn) {
    upscQuizNextBtn.addEventListener("click", () => {
      generateUpscQuestion();
    });
  }

  atlasChipButtons.forEach((chip) => {
    chip.addEventListener("click", () => {
      atlasRegion = chip.dataset.atlasRegion || "World";
      updateUI();
      fitAreaView("Atlas", true);
    });
  });

  if (atlasLandmarksToggleBtn) {
    atlasLandmarksToggleBtn.addEventListener("click", () => {
      atlasShowLandmarks = !atlasShowLandmarks;
      visibleLandmarkIds.clear();
      if (atlasShowLandmarks) {
        atlasSelectedId = null;
      } else {
        atlasSelectedLandmarkId = null;
      }
      if (atlasSearchInput) atlasSearchInput.value = "";
      if (atlasSuggestionsEl) atlasSuggestionsEl.hidden = true;
      updateUI();
    });
  }

  if (atlasLabelsToggleBtn) {
    atlasLabelsToggleBtn.addEventListener("click", () => {
      if (atlasShowLandmarks) return;
      atlasShowAllLabels = !atlasShowAllLabels;
      updateUI();
    });
  }

  if (atlasSearchInput) {
    atlasSearchInput.addEventListener("input", () => {
      renderAtlasSuggestions(atlasSearchInput.value);
    });

    atlasSearchInput.addEventListener("keydown", (event) => {
      if (event.key !== "Enter") return;
      event.preventDefault();
      const q = stripLeadingThe(normalizeName(atlasSearchInput.value));
      if (!q) return;
      if (atlasShowLandmarks) {
        const lmMatch = ATLAS_LANDMARKS.find(
          (lm) => normalizeName(lm.name).includes(q) || normalizeName(lm.city).includes(q)
        );
        if (lmMatch) {
          atlasSearchInput.value = lmMatch.name;
          if (atlasSuggestionsEl) atlasSuggestionsEl.hidden = true;
          selectAtlasLandmark(lmMatch, true);
        }
        return;
      }
      const match = quizCountries.find((c) => {
        if (normalizeName(c.displayName).includes(q)) return true;
        for (const alias of c.acceptedNames) {
          if (alias.includes(q)) return true;
        }
        return false;
      });
      if (match) {
        atlasSearchInput.value = match.displayName;
        if (atlasSuggestionsEl) atlasSuggestionsEl.hidden = true;
        selectAtlasCountry(match, true);
      }
    });
  }

  function clearAtlasSelection() {
    atlasSelectedId = null;
    if (atlasSearchInput) atlasSearchInput.value = "";
    if (atlasSuggestionsEl) atlasSuggestionsEl.hidden = true;
    updateUI();
  }

  if (atlasCardClose) atlasCardClose.addEventListener("click", clearAtlasSelection);
  if (atlasCardClear) atlasCardClear.addEventListener("click", clearAtlasSelection);
  if (atlasCardZoom) {
    atlasCardZoom.addEventListener("click", () => {
      if (!isAtlasMode() || !atlasSelectedId) return;
      const sel = countries.find((c) => c.id === atlasSelectedId);
      if (sel) zoomToTarget(sel, 18);
    });
  }

  function resetStatesView() {
    statesCountryFilter = "ALL";
    statesSelectedId = null;
    if (statesSearchInput) statesSearchInput.value = "";
    if (statesSuggestionsEl) statesSuggestionsEl.hidden = true;
    updateUI();
    fitAreaView("States", true);
  }

  if (statesCountrySelect) {
    statesCountrySelect.addEventListener("change", () => {
      const val = statesCountrySelect.value || "ALL";
      if (val === "ALL") {
        resetStatesView();
        return;
      }
      const list = statesByCountry.get(val) || [];
      selectStateFeature(list[0] || null, val, true);
    });
  }
  if (statesAllBtn) statesAllBtn.addEventListener("click", resetStatesView);
  if (stateCardWorld) stateCardWorld.addEventListener("click", resetStatesView);
  if (stateCardClose) {
    stateCardClose.addEventListener("click", () => {
      statesSelectedId = null;
      if (statesCountryFilter === "ALL" && stateInfoCard) {
        stateInfoCard.hidden = true;
      } else {
        resetStatesView();
      }
    });
  }
  if (stateCardZoom) {
    stateCardZoom.addEventListener("click", () => {
      if (!isStatesMode()) return;
      const sel = statesSelectedId
        ? statesFeatures.find((s) => s.properties.id === statesSelectedId)
        : null;
      selectStateFeature(sel, statesCountryFilter, true);
    });
  }
  if (statesLabelsToggleBtn) {
    statesLabelsToggleBtn.addEventListener("click", () => {
      statesShowLabels = !statesShowLabels;
      updateUI();
    });
  }
  if (statesSearchInput) {
    statesSearchInput.addEventListener("input", () => {
      renderStatesSuggestions(statesSearchInput.value);
    });
    statesSearchInput.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" || !statesLoaded) return;
      event.preventDefault();
      const q = stripLeadingThe(normalizeName(statesSearchInput.value));
      if (!q) return;
      const stateMatch = statesFeatures.find(
        (s) =>
          normalizeName(s.properties.n).includes(q) ||
          (s.properties.code && s.properties.code.toLowerCase() === q)
      );
      if (stateMatch) {
        statesSearchInput.value = stateMatch.properties.n;
        if (statesSuggestionsEl) statesSuggestionsEl.hidden = true;
        selectStateFeature(stateMatch, stateMatch.properties.c, true);
        return;
      }
      const countryMatch = quizCountries.find(
        (c) => normalizeName(c.displayName).includes(q) && statesByCountry.has(c.name)
      );
      if (countryMatch) {
        statesSearchInput.value = countryMatch.displayName;
        if (statesSuggestionsEl) statesSuggestionsEl.hidden = true;
        const list = statesByCountry.get(countryMatch.name) || [];
        selectStateFeature(list[0] || null, countryMatch.name, true);
      }
    });
  }

  resetBtn.addEventListener("click", () => {
    if (isStatesMode()) {
      resetStatesView();
      return;
    }

    if (isAtlasMode()) {
      atlasSelectedId = null;
      atlasSelectedLandmarkId = null;
      if (atlasSearchInput) atlasSearchInput.value = "";
      if (atlasSuggestionsEl) atlasSuggestionsEl.hidden = true;
      updateUI();
      fitAreaView("Atlas", true);
      return;
    }
    if (isUpscMode()) {
      stopUpscPlayback();
      if (upscMode === "quiz") {
        upscQuizRight = 0;
        upscQuizTotal = 0;
        generateUpscQuestion();
      } else {
        upscIndex = 0;
        upscLastScope = null;
        renderUpscUI(true);
      }
      return;
    }
    const key = getProgressKey();
    solvedByArea[key] = new Set();
    revealedByArea[key] = new Set();
    locateAwaitNext = false;
    hintStep = 0;
    setFeedback("", "");
    countryInput.value = "";
    pickNextTarget();
    updateUI();
    if (isLocateMode()) {
      fitAreaView("Locate", true);
    } else {
      countryInput.focus();
    }
  });

  if (globeSpinBtn) {
    globeSpinBtn.addEventListener("click", () => {
      if (!isGlobeView()) return;
      if (!globeSpinning) {
        globeSpinSpeed = globeLastNonZeroSpeed || 1;
      }
      setGlobeSpinning(!globeSpinning);
    });
  }

  if (globeSpeedSlider) {
    globeSpeedSlider.addEventListener("input", () => {
      if (!isGlobeView()) return;
      const val = parseFloat(globeSpeedSlider.value);
      if (!Number.isFinite(val) || val <= 0) {
        setGlobeSpinning(false);
      } else {
        globeSpinSpeed = val;
        globeLastNonZeroSpeed = val;
        if (!globeSpinning) {
          setGlobeSpinning(true);
        } else {
          updateSpinButton();
        }
      }
    });
  }

  zoomInBtn.addEventListener("click", () => {
    if (isGlobeView()) {
      stopGlobeTween();
      globeScaleMult = Math.min(12, globeScaleMult * 1.4);
      renderGlobeFrame();
      return;
    }
    svg.transition().duration(220).call(zoomBehavior.scaleBy, 1.45);
  });

  zoomOutBtn.addEventListener("click", () => {
    if (isGlobeView()) {
      stopGlobeTween();
      globeScaleMult = Math.max(0.85, globeScaleMult / 1.4);
      renderGlobeFrame();
      return;
    }
    svg.transition().duration(220).call(zoomBehavior.scaleBy, 1 / 1.45);
  });

  zoomTargetBtn.addEventListener("click", () => zoomToTarget());

  zoomResetBtn.addEventListener("click", () => {
    fitAreaView(currentArea, true);
  });

  const THEME_STORAGE_KEY = "world-quiz-theme";
  const FONT_STORAGE_KEY = "world-quiz-font-v1";
  const VALID_FONTS = new Set([
    "sans",
    "serif",
    "mono",
    "rounded",
    "editorial",
    "humanist",
    "slab",
    "classic",
  ]);

  let currentUser = null;
  let publicSiteState = {
    broadcast: "",
    focusCountry: "",
    customUpscEvents: [],
    hasAdmin: true,
  };
  let adminDashboardData = null;
  let currentAdminTab = "pulse";
  let adminUserFilter = "all";
  let adminInspectedUserKey = null;
  let broadcastDismissedText = null;
  let progressSaveTimer = null;
  let usernameCheckTimer = null;
  let usernameCheckSeq = 0;

  async function apiJson(url, options = {}) {
    const opts = {
      credentials: "same-origin",
      ...options,
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...(options.headers || {}),
      },
    };
    const res = await fetch(url, opts);
    let data = {};
    try {
      data = await res.json();
    } catch (_) {
      data = {};
    }
    if (!res.ok) {
      const err = new Error(data.error || `Request failed (${res.status})`);
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  function applyTheme(theme) {
    const isDark = theme === "dark";
    document.documentElement.dataset.theme = isDark ? "dark" : "light";
    if (themeToggleBtn) {
      themeToggleBtn.textContent = isDark ? "Dark" : "Light";
      themeToggleBtn.classList.toggle("active", isDark);
      themeToggleBtn.setAttribute("aria-pressed", String(isDark));
      themeToggleBtn.title = isDark ? "Switch to light mode" : "Switch to dark mode";
    }
  }

  function applyFont(font) {
    const chosen = VALID_FONTS.has(font) ? font : "sans";
    document.documentElement.dataset.font = chosen;
    fontOptionButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.font === chosen);
    });
  }

  function normalizeUsernameDisplay(raw) {
    return String(raw || "")
      .trim()
      .replace(/^@+/, "")
      .replace(/\s+/g, " ");
  }

  function getCanonicalUsernameKey(raw) {
    return normalizeUsernameDisplay(raw)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
  }

  function isCurrentUserAdmin() {
    return Boolean(currentUser && currentUser.role === "admin");
  }

  function serializeAreaSets(obj) {
    const out = {};
    for (const [k, setVal] of Object.entries(obj)) {
      if (setVal && setVal.size > 0) {
        out[k] = [...setVal];
      }
    }
    return out;
  }

  function deserializeAreaSets(rawObj) {
    const out = {};
    if (!rawObj || typeof rawObj !== "object") return out;
    for (const [k, arr] of Object.entries(rawObj)) {
      if (Array.isArray(arr)) {
        out[k] = new Set(arr.filter((x) => typeof x === "string"));
      }
    }
    return out;
  }

  function buildCurrentProgressPayload() {
    return {
      solvedByArea: serializeAreaSets(solvedByArea),
      revealedByArea: serializeAreaSets(revealedByArea),
      missedNames: [...missedNames],
      theme: document.documentElement.dataset.theme || "light",
      font: document.documentElement.dataset.font || "sans",
    };
  }

  async function saveCurrentUserDataNow() {
    if (!currentUserKey) return;
    try {
      await apiJson("/api/me/progress", {
        method: "PUT",
        body: JSON.stringify(buildCurrentProgressPayload()),
      });
    } catch (_) {
      // Ignore transient offline errors
    }
  }

  function saveCurrentUserData() {
    if (!currentUserKey) return;
    if (progressSaveTimer) clearTimeout(progressSaveTimer);
    progressSaveTimer = setTimeout(() => {
      progressSaveTimer = null;
      saveCurrentUserDataNow();
    }, 250);
  }

  function applyLoadedProgress(parsed) {
    if (!parsed || typeof parsed !== "object" || !Object.keys(parsed).length) return false;
    solvedByArea = deserializeAreaSets(parsed.solvedByArea);
    revealedByArea = deserializeAreaSets(parsed.revealedByArea);
    if (Array.isArray(parsed.missedNames)) {
      missedNames = new Set(parsed.missedNames.filter((x) => typeof x === "string"));
      saveMissedNames();
      updateMissedBadge();
    }
    if (parsed.theme === "dark" || parsed.theme === "light") {
      applyTheme(parsed.theme);
      try {
        localStorage.setItem(THEME_STORAGE_KEY, parsed.theme);
      } catch (_) {
        // Ignore
      }
    }
    if (parsed.font && VALID_FONTS.has(parsed.font)) {
      applyFont(parsed.font);
      try {
        localStorage.setItem(FONT_STORAGE_KEY, parsed.font);
      } catch (_) {
        // Ignore
      }
    }
    return true;
  }

  function updateAccountUI() {
    if (!accountBtn) return;
    const isAdmin = isCurrentUserAdmin();
    if (currentUserKey && currentUsername) {
      accountBtn.textContent = isAdmin ? `⌘ @${currentUsername}` : `@${currentUsername}`;
      accountBtn.classList.add("signed-in");
      accountBtn.classList.toggle("is-admin", isAdmin);
      accountBtn.title = isAdmin
        ? `Open Admin Command Deck (@${currentUsername})`
        : `Signed in as @${currentUsername}`;
    } else {
      accountBtn.textContent = "Sign in";
      accountBtn.classList.remove("signed-in", "is-admin");
      accountBtn.title = "Sign in or create account";
    }

    if (openAdminDeckBtn) {
      openAdminDeckBtn.hidden = !isAdmin;
    }
    if (adminIdentitySub && currentUsername) {
      adminIdentitySub.textContent = `@${currentUsername} · Admin Authority`;
    }
    if (authBootstrapWrap) {
      authBootstrapWrap.hidden = Boolean(publicSiteState.hasAdmin) || Boolean(currentUserKey);
    }

    if (authView && profileView) {
      const loggedIn = Boolean(currentUserKey && currentUsername);
      authView.hidden = loggedIn;
      profileView.hidden = !loggedIn;
      if (loggedIn) {
        if (profileAvatarEl) profileAvatarEl.textContent = currentUsername.charAt(0).toUpperCase();
        if (profileUsernameEl) profileUsernameEl.textContent = `@${currentUsername}`;
        if (profileStatsEl) {
          const totalSolved = Object.values(solvedByArea).reduce(
            (sum, setVal) => sum + (setVal ? setVal.size : 0),
            0
          );
          profileStatsEl.textContent = isAdmin
            ? `Admin ID · ${totalSolved} saved solve${totalSolved === 1 ? "" : "s"}`
            : `${totalSolved} saved solve${totalSolved === 1 ? "" : "s"} · ${missedNames.size} in Missed`;
        }
      }
    }
  }

  async function loadMeAndPublicState() {
    try {
      const [meRes, pubRes] = await Promise.all([
        apiJson("/api/me"),
        apiJson("/api/public-state"),
      ]);
      if (pubRes && typeof pubRes === "object") {
        publicSiteState = {
          broadcast: pubRes.broadcast || "",
          focusCountry: pubRes.focusCountry || "",
          customUpscEvents: Array.isArray(pubRes.customUpscEvents) ? pubRes.customUpscEvents : [],
          hasAdmin: pubRes.hasAdmin !== false,
        };
      }
      if (meRes && meRes.user) {
        currentUser = meRes.user;
        currentUserKey = meRes.user.userKey;
        currentUsername = meRes.user.username;
        applyLoadedProgress(meRes.progress);
      } else {
        currentUser = null;
        currentUserKey = null;
        currentUsername = null;
      }
    } catch (_) {
      currentUser = null;
      currentUserKey = null;
      currentUsername = null;
    }
    updateAccountUI();
  }

  function updateUsernameAvailability() {
    if (!authAvailabilityEl || !authUsernameInput) return;
    if (authMode !== "signup") {
      if (authMode === "bootstrap") {
        authAvailabilityEl.hidden = false;
        authAvailabilityEl.textContent = "Creates the first Admin ID (min 6-char password).";
        authAvailabilityEl.className = "auth-availability";
        return;
      }
      authAvailabilityEl.hidden = true;
      authAvailabilityEl.textContent = "";
      authAvailabilityEl.className = "auth-availability";
      return;
    }

    const clean = normalizeUsernameDisplay(authUsernameInput.value);
    const canonical = getCanonicalUsernameKey(clean);
    authAvailabilityEl.hidden = false;

    if (!clean) {
      authAvailabilityEl.textContent = "Choose a unique username (never shared or duplicated).";
      authAvailabilityEl.className = "auth-availability";
      return;
    }
    if (canonical.length < 2) {
      authAvailabilityEl.textContent = "Include at least 2 letters or numbers.";
      authAvailabilityEl.className = "auth-availability taken";
      return;
    }

    if (usernameCheckTimer) clearTimeout(usernameCheckTimer);
    const seq = ++usernameCheckSeq;
    usernameCheckTimer = setTimeout(async () => {
      try {
        const res = await apiJson(`/api/username-check?u=${encodeURIComponent(clean)}`);
        if (seq !== usernameCheckSeq || authMode !== "signup") return;
        if (!res.valid) {
          authAvailabilityEl.textContent = "Include at least 2 letters or numbers.";
          authAvailabilityEl.className = "auth-availability taken";
          return;
        }
        if (!res.available) {
          if (res.reason === "reserved") {
            authAvailabilityEl.textContent = `@${clean} is reserved for Admin. Use Sign in instead.`;
          } else {
            authAvailabilityEl.textContent = `✕ "@${res.matchedUsername || clean}" is already taken — choose another.`;
          }
          authAvailabilityEl.className = "auth-availability taken";
          return;
        }
        authAvailabilityEl.textContent = `✓ @${clean} is unique and available`;
        authAvailabilityEl.className = "auth-availability ok";
      } catch (_) {
        // Ignore network transient errors during typing
      }
    }, 120);
  }

  function setAuthMode(mode) {
    authMode = mode === "signup" ? "signup" : mode === "bootstrap" ? "bootstrap" : "signin";
    authTabButtons.forEach((tab) => {
      const active = tab.dataset.authMode === authMode;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
    });
    if (authSubmitBtn) {
      authSubmitBtn.textContent =
        authMode === "signup"
          ? "Create account"
          : authMode === "bootstrap"
            ? "Create Owner Admin ID"
            : "Sign in";
    }
    if (authUsernameInput) {
      authUsernameInput.placeholder =
        authMode === "bootstrap" ? "Admin username (e.g. admin)" : "Choose a unique username";
      if (authMode === "bootstrap" && !authUsernameInput.value) {
        authUsernameInput.value = "admin";
      }
    }
    if (authPasswordInput) {
      authPasswordInput.autocomplete = authMode === "signin" ? "current-password" : "new-password";
      authPasswordInput.placeholder =
        authMode === "bootstrap" ? "Strong Admin password (min 6 chars)" : "Enter password";
    }
    if (authMessageEl) {
      authMessageEl.textContent = "";
      authMessageEl.classList.remove("ok");
    }
    updateUsernameAvailability();
  }

  function openAccountModal() {
    if (!accountModal) return;
    setSettingsOpen(false);
    updateAccountUI();
    if (authMessageEl) {
      authMessageEl.textContent = "";
      authMessageEl.classList.remove("ok");
    }
    updateUsernameAvailability();
    accountModal.hidden = false;
    if (!currentUserKey && authUsernameInput) {
      authUsernameInput.focus();
    }
  }

  function closeAccountModal() {
    if (!accountModal) return;
    accountModal.hidden = true;
  }

  function renderAdminBroadcastBanner() {
    if (!adminBroadcastBanner || !adminBroadcastText) return;
    const notice = String(publicSiteState.broadcast || "").trim();
    if (!notice || notice === broadcastDismissedText) {
      adminBroadcastBanner.hidden = true;
      return;
    }
    adminBroadcastText.textContent = notice;
    adminBroadcastBanner.hidden = false;
  }

  function populateAdminFocusSelect() {
    if (!adminFocusCountrySelect) return;
    const currentFocus = publicSiteState.focusCountry || "";
    adminFocusCountrySelect.innerHTML = "";
    const sorted = [...quizCountries].sort((a, b) => a.displayName.localeCompare(b.displayName));
    for (const c of sorted) {
      const opt = document.createElement("option");
      opt.value = c.name;
      opt.textContent = `${c.displayName} (${c.continent})`;
      if (c.name === currentFocus) opt.selected = true;
      adminFocusCountrySelect.appendChild(opt);
    }
  }

  const ADMIN_TAB_META = {
    pulse: [
      "Telemetry & Map Pulse",
      "Real-time learner mastery, global missed hotspots, and platform health",
    ],
    users: [
      "Accounts & Uniqueness Guard",
      "Enforce zero duplicate IDs, inspect progress, reset passcodes, and assign roles",
    ],
    studio: [
      "UPSC & Atlas Studio",
      "Publish broadcasts, pin focus countries, and author custom UPSC Prelims events",
    ],
    security: [
      "Security & Audit Log",
      "Rotate Admin password, inspect blocked duplicates, and export snapshots",
    ],
  };

  function showAdminToast(msg, isError = false) {
    if (!adminStatusToast) return;
    adminStatusToast.textContent = msg;
    adminStatusToast.style.color = isError ? "var(--feedback-wrong)" : "var(--feedback-right)";
    setTimeout(() => {
      if (adminStatusToast.textContent === msg) {
        adminStatusToast.textContent = "";
      }
    }, 3200);
  }

  function syncPublicStateFromAdmin(payload) {
    if (!payload || typeof payload !== "object") return;
    publicSiteState = {
      ...publicSiteState,
      broadcast: payload.broadcast ?? publicSiteState.broadcast,
      focusCountry: payload.focusCountry ?? publicSiteState.focusCountry,
      customUpscEvents: Array.isArray(payload.customUpscEvents)
        ? payload.customUpscEvents
        : publicSiteState.customUpscEvents,
    };
    renderAdminBroadcastBanner();
    populateAdminFocusSelect();
  }

  async function refreshAdminDashboard() {
    if (!isCurrentUserAdmin()) return;
    try {
      const payload = await apiJson("/api/admin/dashboard");
      adminDashboardData = payload;
      syncPublicStateFromAdmin(payload);
      renderAdminDashboard();
    } catch (err) {
      showAdminToast(err.message || "Could not load Admin dashboard.", true);
    }
  }

  function openAdminConsole(initialTab) {
    if (!adminConsole || !isCurrentUserAdmin()) return;
    closeAccountModal();
    setSettingsOpen(false);
    if (initialTab) currentAdminTab = initialTab;
    adminConsole.hidden = false;
    switchAdminTab(currentAdminTab);
    refreshAdminDashboard();
  }

  function closeAdminConsole() {
    if (!adminConsole) return;
    adminConsole.hidden = true;
  }

  function switchAdminTab(tabName) {
    currentAdminTab = ADMIN_TAB_META[tabName] ? tabName : "pulse";
    adminNavButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.adminTab === currentAdminTab);
    });
    adminPanels.forEach((panel) => {
      panel.hidden = panel.dataset.adminPanel !== currentAdminTab;
    });
    const [title, sub] = ADMIN_TAB_META[currentAdminTab];
    if (adminPanelHeading) adminPanelHeading.textContent = title;
    if (adminPanelSub) adminPanelSub.textContent = sub;
    renderAdminDashboard();
  }

  function renderAdminDashboard() {
    const data = adminDashboardData || {
      accounts: [],
      auditLog: [],
      customUpscEvents: publicSiteState.customUpscEvents || [],
      broadcast: publicSiteState.broadcast || "",
    };
    const entries = Array.isArray(data.accounts) ? data.accounts : [];
    const auditEntries = Array.isArray(data.auditLog) ? data.auditLog : [];
    const customUpsc = Array.isArray(data.customUpscEvents) ? data.customUpscEvents : [];

    if (adminUsersCountBadge) adminUsersCountBadge.textContent = String(entries.length);
    if (adminAuditCountBadge) adminAuditCountBadge.textContent = String(auditEntries.length);

    let adminCount = 0;
    let totalSolves = 0;
    const areaRegions = [
      "World",
      "Africa",
      "Asia",
      "Europe",
      "North America",
      "South America",
      "Oceania",
    ];
    const regionSum = Object.fromEntries(areaRegions.map((r) => [r, 0]));
    const missedFrequency = new Map();

    for (const acc of entries) {
      if (acc.role === "admin") adminCount += 1;
      const snap = acc.progress || {};
      const solvedMap = snap.solvedByArea || {};
      const uniqueSolvedForUser = new Set();
      for (const list of Object.values(solvedMap)) {
        if (Array.isArray(list)) {
          for (const id of list) uniqueSolvedForUser.add(id);
        }
      }
      totalSolves += uniqueSolvedForUser.size;
      for (const r of areaRegions) {
        const len = Array.isArray(solvedMap[r]) ? solvedMap[r].length : 0;
        regionSum[r] += len;
      }
      if (Array.isArray(snap.missedNames)) {
        for (const name of snap.missedNames) {
          missedFrequency.set(name, (missedFrequency.get(name) || 0) + 1);
        }
      }
    }

    const sortedMissed = [...missedFrequency.entries()].sort((a, b) => b[1] - a[1]);
    const blockedCount = auditEntries.filter((e) => e.action === "DUPLICATE_BLOCKED").length;

    if (adminKpiUsers) adminKpiUsers.textContent = String(entries.length);
    if (adminKpiUsersSub) {
      adminKpiUsersSub.textContent = `${adminCount} admin · ${entries.length - adminCount} explorer${entries.length - adminCount === 1 ? "" : "s"}`;
    }
    if (adminKpiMastery) adminKpiMastery.textContent = String(totalSolves);
    if (adminKpiMasterySub) adminKpiMasterySub.textContent = "Total countries solved across profiles";
    if (adminKpiHotspot) {
      adminKpiHotspot.textContent = sortedMissed.length ? sortedMissed[0][0] : "None yet";
    }
    if (adminKpiHotspotSub) {
      adminKpiHotspotSub.textContent = sortedMissed.length
        ? `Missed in ${sortedMissed[0][1]} profile${sortedMissed[0][1] === 1 ? "" : "s"}`
        : "Zero missed nations logged";
    }
    if (adminKpiCustom) adminKpiCustom.textContent = String(customUpsc.length);
    if (adminKpiCustomSub) {
      adminKpiCustomSub.textContent = `${blockedCount} duplicate signup${blockedCount === 1 ? "" : "s"} blocked`;
    }

    if (adminRegionBars) {
      adminRegionBars.innerHTML = "";
      const accountDivisor = Math.max(1, entries.length);
      for (const r of areaRegions) {
        const totalInRegion = Math.max(1, getAreaCountries(r).length);
        const avgSolved = Math.min(totalInRegion, regionSum[r] / accountDivisor);
        const pct = Math.round((avgSolved / totalInRegion) * 100);

        const row = document.createElement("div");
        row.className = "admin-bar-row";
        const meta = document.createElement("div");
        meta.className = "admin-bar-meta";
        const lbl = document.createElement("span");
        lbl.textContent = r;
        const val = document.createElement("span");
        val.textContent = `${regionSum[r]} solved · ${pct}% avg (/${totalInRegion})`;
        meta.append(lbl, val);

        const track = document.createElement("div");
        track.className = "admin-bar-track";
        const fill = document.createElement("div");
        fill.className = "admin-bar-fill";
        fill.style.width = `${pct}%`;
        track.appendChild(fill);

        row.append(meta, track);
        adminRegionBars.appendChild(row);
      }
    }

    if (adminMissedList) {
      adminMissedList.innerHTML = "";
      if (!sortedMissed.length) {
        const empty = document.createElement("div");
        empty.className = "admin-empty";
        empty.textContent = "No missed countries yet. Hint or Reveal actions feed this radar.";
        adminMissedList.appendChild(empty);
      } else {
        for (const [countryName, hits] of sortedMissed.slice(0, 10)) {
          const item = document.createElement("div");
          item.className = "admin-list-item";
          const left = document.createElement("strong");
          left.textContent = countryName;
          const right = document.createElement("span");
          right.className = "admin-card-tag";
          right.textContent = `${hits} profile${hits === 1 ? "" : "s"}`;
          item.append(left, right);
          adminMissedList.appendChild(item);
        }
      }
    }

    renderAdminUsersList(entries, adminCount);
    renderAdminStudioLists(customUpsc, data.broadcast || "");
    renderAdminAuditList(auditEntries);
  }

  function applyAdminMutationPayload(payload, toastMsg) {
    adminDashboardData = payload;
    syncPublicStateFromAdmin(payload);
    if (toastMsg) showAdminToast(toastMsg);
    renderAdminDashboard();
  }

  function renderAdminUsersList(entries, adminCount) {
    if (!adminUsersList) return;
    adminUsersList.innerHTML = "";
    const query = normalizeUsernameDisplay(adminUserSearchInput ? adminUserSearchInput.value : "").toLowerCase();

    const filtered = entries
      .filter((acc) => {
        if (!acc || typeof acc !== "object") return false;
        const role = acc.role === "admin" ? "admin" : "user";
        if (adminUserFilter !== "all" && role !== adminUserFilter) return false;
        if (!query) return true;
        return (
          acc.username.toLowerCase().includes(query) ||
          (acc.canonicalKey || "").includes(query)
        );
      })
      .sort((a, b) => {
        if (a.role === "admin" && b.role !== "admin") return -1;
        if (b.role === "admin" && a.role !== "admin") return 1;
        return (a.createdAt || 0) - (b.createdAt || 0);
      });

    if (!filtered.length) {
      const empty = document.createElement("div");
      empty.className = "admin-empty";
      empty.textContent = "No accounts match the current search or filter.";
      adminUsersList.appendChild(empty);
      return;
    }

    for (const acc of filtered) {
      const key = acc.userKey;
      const isSelf = key === currentUserKey;
      const role = acc.role === "admin" ? "admin" : "user";
      const snap = acc.progress || {};
      const worldSolved = Array.isArray(snap.solvedByArea?.World) ? snap.solvedByArea.World.length : 0;
      const missedCount = Array.isArray(snap.missedNames) ? snap.missedNames.length : 0;
      const canonical = acc.canonicalKey || getCanonicalUsernameKey(acc.username || key);

      const card = document.createElement("div");
      card.className = "admin-user-card";

      const top = document.createElement("div");
      top.className = "admin-user-top";

      const idWrap = document.createElement("div");
      idWrap.className = "admin-user-id";
      const avatar = document.createElement("span");
      avatar.className = "profile-avatar";
      avatar.textContent = acc.username.charAt(0).toUpperCase();

      const info = document.createElement("div");
      const nameRow = document.createElement("div");
      nameRow.style.display = "flex";
      nameRow.style.alignItems = "center";
      nameRow.style.gap = "7px";
      const nameEl = document.createElement("strong");
      nameEl.textContent = `@${acc.username}`;
      const badge = document.createElement("span");
      badge.className = `admin-role-badge ${role === "admin" ? "admin" : ""}`;
      badge.textContent = role === "admin" ? "Admin" : "Explorer";
      nameRow.append(nameEl, badge);
      if (isSelf) {
        const you = document.createElement("span");
        you.className = "admin-card-tag";
        you.textContent = "(Current session)";
        nameRow.appendChild(you);
      }

      const meta = document.createElement("div");
      meta.className = "admin-user-meta";
      meta.textContent = `unique key: ${canonical} · ${worldSolved} World solved · ${missedCount} missed · theme ${snap.theme || "default"}`;
      info.append(nameRow, meta);
      idWrap.append(avatar, info);

      const actions = document.createElement("div");
      actions.className = "admin-user-actions";

      const inspectBtn = document.createElement("button");
      inspectBtn.type = "button";
      inspectBtn.className = "admin-mini-btn";
      inspectBtn.textContent = adminInspectedUserKey === key ? "Hide Details" : "Inspect";
      inspectBtn.addEventListener("click", () => {
        adminInspectedUserKey = adminInspectedUserKey === key ? null : key;
        renderAdminDashboard();
      });
      actions.appendChild(inspectBtn);

      if (!(role === "admin" && adminCount <= 1) && !isSelf) {
        const roleBtn = document.createElement("button");
        roleBtn.type = "button";
        roleBtn.className = "admin-mini-btn";
        roleBtn.textContent = role === "admin" ? "Demote" : "Make Admin";
        roleBtn.addEventListener("click", async () => {
          try {
            const payload = await apiJson(`/api/admin/users/${encodeURIComponent(key)}/role`, {
              method: "PATCH",
            });
            applyAdminMutationPayload(payload, `Updated role for @${acc.username}.`);
          } catch (err) {
            showAdminToast(err.message, true);
          }
        });
        actions.appendChild(roleBtn);
      }

      const resetPassBtn = document.createElement("button");
      resetPassBtn.type = "button";
      resetPassBtn.className = "admin-mini-btn";
      resetPassBtn.textContent = "Set Pass";
      resetPassBtn.addEventListener("click", async () => {
        const nextPass = window.prompt(`Enter new password for @${acc.username} (min 4 chars):`);
        if (nextPass === null) return;
        if (nextPass.length < 4) {
          showAdminToast("Password must be at least 4 characters.", true);
          return;
        }
        try {
          const payload = await apiJson(`/api/admin/users/${encodeURIComponent(key)}/password`, {
            method: "PATCH",
            body: JSON.stringify({ password: nextPass }),
          });
          applyAdminMutationPayload(payload, `Password updated for @${acc.username}.`);
        } catch (err) {
          showAdminToast(err.message, true);
        }
      });
      actions.appendChild(resetPassBtn);

      const clearProgBtn = document.createElement("button");
      clearProgBtn.type = "button";
      clearProgBtn.className = "admin-mini-btn";
      clearProgBtn.textContent = "Reset Score";
      clearProgBtn.addEventListener("click", async () => {
        try {
          const payload = await apiJson(`/api/admin/users/${encodeURIComponent(key)}/progress`, {
            method: "DELETE",
          });
          if (isSelf) {
            solvedByArea = {};
            revealedByArea = {};
            updateUI();
          }
          applyAdminMutationPayload(payload, `Progress reset for @${acc.username}.`);
        } catch (err) {
          showAdminToast(err.message, true);
        }
      });
      actions.appendChild(clearProgBtn);

      if (!isSelf) {
        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "admin-mini-btn danger";
        delBtn.textContent = "Delete";
        delBtn.addEventListener("click", async () => {
          try {
            const payload = await apiJson(`/api/admin/users/${encodeURIComponent(key)}`, {
              method: "DELETE",
            });
            applyAdminMutationPayload(payload, `Deleted @${acc.username}.`);
          } catch (err) {
            showAdminToast(err.message, true);
          }
        });
        actions.appendChild(delBtn);
      }

      top.append(idWrap, actions);
      card.appendChild(top);

      if (adminInspectedUserKey === key) {
        const detail = document.createElement("div");
        detail.className = "admin-user-inspect";
        const areaSummary = Object.entries(snap.solvedByArea || {})
          .map(([areaName, list]) => `${areaName}: ${Array.isArray(list) ? list.length : 0}`)
          .join(" · ");
        const missedSummary = Array.isArray(snap.missedNames) && snap.missedNames.length
          ? snap.missedNames.slice(0, 12).join(", ")
          : "None";
        const p1 = document.createElement("div");
        p1.textContent = `Solved by region: ${areaSummary || "No solved countries yet"}`;
        const p2 = document.createElement("div");
        p2.textContent = `Missed countries: ${missedSummary}`;
        const p3 = document.createElement("div");
        p3.textContent = `Created: ${acc.createdAt ? new Date(acc.createdAt).toLocaleString() : "Unknown"} · Font: ${snap.font || "sans"}`;
        detail.append(p1, p2, p3);
        card.appendChild(detail);
      }

      adminUsersList.appendChild(card);
    }
  }

  function renderAdminStudioLists(customUpsc, broadcastText) {
    if (adminBroadcastInput) {
      adminBroadcastInput.value = broadcastText || "";
    }
    if (!adminCustomUpscList) return;
    adminCustomUpscList.innerHTML = "";
    if (!customUpsc.length) {
      const empty = document.createElement("div");
      empty.className = "admin-empty";
      empty.textContent = "No custom UPSC events added yet. Events you add above sync straight into UPSC Timeline & Quiz.";
      adminCustomUpscList.appendChild(empty);
      return;
    }

    for (const ev of customUpsc) {
      const item = document.createElement("div");
      item.className = "admin-list-item";
      const left = document.createElement("div");
      const title = document.createElement("strong");
      title.textContent = `${ev.yearLabel} — ${ev.title}`;
      const sub = document.createElement("div");
      sub.className = "admin-user-meta";
      sub.textContent = `${ev.place} · ${ev.ruler}`;
      left.append(title, sub);

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "admin-mini-btn danger";
      delBtn.textContent = "Remove";
      delBtn.addEventListener("click", async () => {
        try {
          const payload = await apiJson(`/api/admin/studio/upsc/${encodeURIComponent(ev.id)}`, {
            method: "DELETE",
          });
          applyAdminMutationPayload(payload, `Removed "${ev.title}".`);
          if (isUpscMode()) renderUpscUI(false);
        } catch (err) {
          showAdminToast(err.message, true);
        }
      });

      item.append(left, delBtn);
      adminCustomUpscList.appendChild(item);
    }
  }

  function renderAdminAuditList(auditEntries) {
    if (!adminAuditList) return;
    adminAuditList.innerHTML = "";
    if (!auditEntries.length) {
      const empty = document.createElement("div");
      empty.className = "admin-empty";
      empty.textContent = "Audit trail is clear.";
      adminAuditList.appendChild(empty);
      return;
    }
    for (const entry of auditEntries) {
      const item = document.createElement("div");
      item.className = "admin-list-item";
      const left = document.createElement("div");
      const act = document.createElement("strong");
      act.textContent = entry.action;
      const desc = document.createElement("div");
      desc.className = "admin-user-meta";
      desc.textContent = `${entry.detail} (by @${entry.actor || "guest"})`;
      left.append(act, desc);

      const ts = document.createElement("span");
      ts.className = "admin-card-tag";
      ts.textContent = new Date(entry.ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      item.append(left, ts);
      adminAuditList.appendChild(item);
    }
  }

  function initTheme() {
    let saved = null;
    try {
      saved = localStorage.getItem(THEME_STORAGE_KEY);
    } catch (_) {
      saved = null;
    }
    const prefersDark =
      window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(saved === "dark" || saved === "light" ? saved : prefersDark ? "dark" : "light");
  }

  function initFont() {
    let saved = null;
    try {
      saved = localStorage.getItem(FONT_STORAGE_KEY);
    } catch (_) {
      saved = null;
    }
    applyFont(saved || "sans");
  }

  function setSettingsOpen(open) {
    if (!settingsMenu || !settingsBtn) return;
    settingsMenu.hidden = !open;
    settingsBtn.setAttribute("aria-expanded", String(open));
  }

  if (accountBtn) {
    accountBtn.addEventListener("click", () => {
      if (isCurrentUserAdmin()) {
        openAdminConsole();
      } else {
        openAccountModal();
      }
    });
  }
  if (openAdminDeckBtn) {
    openAdminDeckBtn.addEventListener("click", () => openAdminConsole());
  }
  if (accountCloseBtn) {
    accountCloseBtn.addEventListener("click", closeAccountModal);
  }
  if (accountModal) {
    accountModal.addEventListener("click", (event) => {
      if (event.target === accountModal) closeAccountModal();
    });
  }
  if (authBootstrapBtn) {
    authBootstrapBtn.addEventListener("click", () => {
      setAuthMode("bootstrap");
      if (authPasswordInput) authPasswordInput.focus();
    });
  }

  if (adminCloseBtn) adminCloseBtn.addEventListener("click", closeAdminConsole);
  if (adminReturnBtn) adminReturnBtn.addEventListener("click", closeAdminConsole);
  if (adminConsole) {
    adminConsole.addEventListener("click", (event) => {
      if (event.target === adminConsole) closeAdminConsole();
    });
  }
  adminNavButtons.forEach((btn) => {
    btn.addEventListener("click", () => switchAdminTab(btn.dataset.adminTab));
  });

  if (adminBroadcastDismiss) {
    adminBroadcastDismiss.addEventListener("click", () => {
      broadcastDismissedText = adminBroadcastText ? adminBroadcastText.textContent : "";
      if (adminBroadcastBanner) adminBroadcastBanner.hidden = true;
    });
  }

  if (adminLaunchMissedDrill) {
    adminLaunchMissedDrill.addEventListener("click", () => {
      closeAdminConsole();
      locateRegion = "Missed";
      locateChipButtons.forEach((b) => {
        b.classList.toggle("active", b.dataset.locateRegion === "Missed");
      });
      selectArea("Locate");
    });
  }

  adminUserFilterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      adminUserFilter = btn.dataset.userFilter || "all";
      adminUserFilterButtons.forEach((b) => {
        b.classList.toggle("active", b.dataset.userFilter === adminUserFilter);
      });
      renderAdminDashboard();
    });
  });

  if (adminUserSearchInput) {
    adminUserSearchInput.addEventListener("input", () => renderAdminDashboard());
  }

  if (adminCreateUserForm) {
    adminCreateUserForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const rawUser = normalizeUsernameDisplay(adminNewUsernameInput ? adminNewUsernameInput.value : "");
      const password = adminNewPasswordInput ? adminNewPasswordInput.value : "";
      const role = adminNewRoleSelect && adminNewRoleSelect.value === "admin" ? "admin" : "user";

      try {
        const payload = await apiJson("/api/admin/users", {
          method: "POST",
          body: JSON.stringify({ username: rawUser, password, role }),
        });
        if (adminCreateMsg) {
          adminCreateMsg.textContent = `✓ Created unique account @${rawUser}`;
          adminCreateMsg.className = "admin-form-msg ok";
        }
        if (adminNewUsernameInput) adminNewUsernameInput.value = "";
        if (adminNewPasswordInput) adminNewPasswordInput.value = "";
        applyAdminMutationPayload(payload);
      } catch (err) {
        if (adminCreateMsg) {
          adminCreateMsg.textContent = err.message;
          adminCreateMsg.className = "admin-form-msg";
        }
        refreshAdminDashboard();
      }
    });
  }

  if (adminBroadcastSaveBtn) {
    adminBroadcastSaveBtn.addEventListener("click", async () => {
      const text = adminBroadcastInput ? adminBroadcastInput.value.trim() : "";
      try {
        broadcastDismissedText = null;
        const payload = await apiJson("/api/admin/studio/broadcast", {
          method: "POST",
          body: JSON.stringify({ text }),
        });
        applyAdminMutationPayload(payload, text ? "Notice published globally." : "Notice cleared.");
      } catch (err) {
        showAdminToast(err.message, true);
      }
    });
  }

  if (adminBroadcastClearBtn) {
    adminBroadcastClearBtn.addEventListener("click", async () => {
      try {
        if (adminBroadcastInput) adminBroadcastInput.value = "";
        broadcastDismissedText = null;
        const payload = await apiJson("/api/admin/studio/broadcast", {
          method: "POST",
          body: JSON.stringify({ text: "" }),
        });
        applyAdminMutationPayload(payload, "Broadcast cleared.");
      } catch (err) {
        showAdminToast(err.message, true);
      }
    });
  }

  if (adminFocusSaveBtn) {
    adminFocusSaveBtn.addEventListener("click", async () => {
      const country = adminFocusCountrySelect ? adminFocusCountrySelect.value : "";
      if (!country) return;
      try {
        const payload = await apiJson("/api/admin/studio/focus", {
          method: "POST",
          body: JSON.stringify({ country }),
        });
        applyAdminMutationPayload(payload, `Pinned "${country}" as focus country.`);
      } catch (err) {
        showAdminToast(err.message, true);
      }
    });
  }

  if (adminFocusJumpBtn) {
    adminFocusJumpBtn.addEventListener("click", () => {
      const name = adminFocusCountrySelect ? adminFocusCountrySelect.value : "";
      const country = countries.find((c) => c.name === name);
      if (!country) return;
      closeAdminConsole();
      selectArea("Atlas");
      selectAtlasCountry(country, true);
    });
  }

  if (adminUpscForm) {
    adminUpscForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const yearNum = parseInt(adminUpscYear ? adminUpscYear.value : "", 10);
      const era = adminUpscEra ? adminUpscEra.value : "gandhian";
      const title = adminUpscTitle ? adminUpscTitle.value.trim() : "";
      const place = adminUpscPlace ? adminUpscPlace.value.trim() : "";
      const coordsRaw = adminUpscCityPreset ? adminUpscCityPreset.value.split(",") : ["77.21", "28.61"];
      const coords = [parseFloat(coordsRaw[0]) || 77.21, parseFloat(coordsRaw[1]) || 28.61];
      const ruler = adminUpscRuler ? adminUpscRuler.value.trim() : "";
      const leaders = adminUpscLeaders ? adminUpscLeaders.value.trim() : "";
      const point = adminUpscPoint ? adminUpscPoint.value.trim() : "";

      try {
        const payload = await apiJson("/api/admin/studio/upsc", {
          method: "POST",
          body: JSON.stringify({
            year: yearNum,
            era,
            title,
            place,
            coords,
            ruler,
            leaders,
            point,
          }),
        });
        if (adminUpscMsg) {
          adminUpscMsg.textContent = `✓ Added "${title}" (${yearNum}) to UPSC module.`;
          adminUpscMsg.className = "admin-form-msg ok";
        }
        adminUpscForm.reset();
        applyAdminMutationPayload(payload);
        if (isUpscMode()) renderUpscUI(false);
      } catch (err) {
        if (adminUpscMsg) {
          adminUpscMsg.textContent = err.message;
          adminUpscMsg.className = "admin-form-msg";
        }
      }
    });
  }

  if (adminPassForm) {
    adminPassForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!currentUserKey || !isCurrentUserAdmin()) return;
      const curPass = adminPassCurrent ? adminPassCurrent.value : "";
      const newPass = adminPassNew ? adminPassNew.value : "";
      const confirmPass = adminPassConfirm ? adminPassConfirm.value : "";

      if (newPass.length < 4) {
        adminPassMsg.textContent = "New password must be at least 4 characters.";
        adminPassMsg.className = "admin-form-msg";
        return;
      }
      if (newPass !== confirmPass) {
        adminPassMsg.textContent = "New passwords do not match.";
        adminPassMsg.className = "admin-form-msg";
        return;
      }

      try {
        const payload = await apiJson("/api/admin/password", {
          method: "POST",
          body: JSON.stringify({ currentPassword: curPass, newPassword: newPass }),
        });
        adminPassMsg.textContent = "✓ Admin password rotated.";
        adminPassMsg.className = "admin-form-msg ok";
        adminPassForm.reset();
        applyAdminMutationPayload(payload);
      } catch (err) {
        adminPassMsg.textContent = err.message;
        adminPassMsg.className = "admin-form-msg";
      }
    });
  }

  if (adminExportBtn) {
    adminExportBtn.addEventListener("click", async () => {
      try {
        const snapshot = await apiJson("/api/admin/export");
        const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `orbis-admin-snapshot-${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        showAdminToast("JSON snapshot downloaded.");
      } catch (err) {
        showAdminToast(err.message, true);
      }
    });
  }

  if (adminClearAuditBtn) {
    adminClearAuditBtn.addEventListener("click", async () => {
      try {
        const payload = await apiJson("/api/admin/audit", { method: "DELETE" });
        applyAdminMutationPayload(payload, "Audit trail cleared.");
      } catch (err) {
        showAdminToast(err.message, true);
      }
    });
  }

  authTabButtons.forEach((tab) => {
    tab.addEventListener("click", () => setAuthMode(tab.dataset.authMode));
  });

  if (authUsernameInput) {
    authUsernameInput.addEventListener("input", updateUsernameAvailability);
  }

  if (authForm) {
    authForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const rawUser = normalizeUsernameDisplay(authUsernameInput ? authUsernameInput.value : "");
      const canonical = getCanonicalUsernameKey(rawUser);
      const password = authPasswordInput ? authPasswordInput.value : "";

      if (rawUser.length < 2 || canonical.length < 2) {
        authMessageEl.textContent = "Username must include at least 2 letters or numbers.";
        authMessageEl.classList.remove("ok");
        return;
      }
      const minPassLen = authMode === "bootstrap" ? 6 : 4;
      if (password.length < minPassLen) {
        authMessageEl.textContent = `Password must be at least ${minPassLen} characters.`;
        authMessageEl.classList.remove("ok");
        return;
      }

      const endpoint =
        authMode === "signup"
          ? "/api/auth/signup"
          : authMode === "bootstrap"
            ? "/api/auth/bootstrap-admin"
            : "/api/auth/signin";

      const reqBody =
        authMode === "signin"
          ? { username: rawUser, password }
          : { username: rawUser, password, progress: buildCurrentProgressPayload() };

      try {
        const res = await apiJson(endpoint, {
          method: "POST",
          body: JSON.stringify(reqBody),
        });
        currentUser = res.user;
        currentUserKey = res.user.userKey;
        currentUsername = res.user.username;
        if (res.hasAdmin) publicSiteState.hasAdmin = true;

        if (authMode === "signin") {
          solvedByArea = {};
          revealedByArea = {};
          applyLoadedProgress(res.progress);
          const remaining = getRemainingCountries(currentArea);
          if (
            remaining.length > 0 &&
            (!targetCountryId || !remaining.some((c) => c.id === targetCountryId))
          ) {
            pickNextTarget();
          } else if (remaining.length === 0) {
            targetCountryId = null;
          }
        }
        updateUI();
        updateAccountUI();
        if (authPasswordInput) authPasswordInput.value = "";
        setAuthMode("signin");
        closeAccountModal();
        if (currentUser.role === "admin") {
          openAdminConsole("pulse");
        }
      } catch (err) {
        authMessageEl.textContent = err.message;
        authMessageEl.classList.remove("ok");
        if (err.status === 409 && authUsernameInput) {
          updateUsernameAvailability();
          authUsernameInput.focus();
        }
      }
    });
  }

  async function handleSignOut() {
    await saveCurrentUserDataNow();
    try {
      await apiJson("/api/auth/signout", { method: "POST" });
    } catch (_) {
      // Clear local session UI regardless
    }
    currentUser = null;
    currentUserKey = null;
    currentUsername = null;
    adminDashboardData = null;
    solvedByArea = {};
    revealedByArea = {};
    locateAwaitNext = false;
    pickNextTarget();
    updateUI();
    updateAccountUI();
    closeAdminConsole();
    closeAccountModal();
  }

  if (signoutBtn) {
    signoutBtn.addEventListener("click", handleSignOut);
  }
  if (adminSignoutBtn) {
    adminSignoutBtn.addEventListener("click", handleSignOut);
  }

  if (settingsBtn && settingsMenu) {
    settingsBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      setSettingsOpen(settingsMenu.hidden);
    });

    settingsMenu.addEventListener("click", (event) => {
      event.stopPropagation();
    });

    document.addEventListener("click", () => {
      if (!settingsMenu.hidden) {
        setSettingsOpen(false);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        if (adminConsole && !adminConsole.hidden) {
          closeAdminConsole();
          return;
        }
        if (accountModal && !accountModal.hidden) {
          closeAccountModal();
          return;
        }
        if (!settingsMenu.hidden) {
          setSettingsOpen(false);
          settingsBtn.focus();
          return;
        }
        if (isAtlasMode() && atlasInfoCard && !atlasInfoCard.hidden) {
          clearAtlasSelection();
          return;
        }
        if (isStatesMode() && stateInfoCard && !stateInfoCard.hidden) {
          resetStatesView();
        }
      }
    });
  }

  fontOptionButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextFont = btn.dataset.font;
      applyFont(nextFont);
      try {
        localStorage.setItem(FONT_STORAGE_KEY, nextFont);
      } catch (_) {
        // Ignore storage failures
      }
      saveCurrentUserData();
      if (isStatesMode()) {
        renderStatesCanvas();
      }
    });
  });

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(nextTheme);
      try {
        localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
      } catch (_) {
        // Ignore storage failures in restricted contexts
      }
      saveCurrentUserData();
      if (isStatesMode()) {
        renderStatesCanvas();
      }
    });
  }

  window.addEventListener("resize", () => {
    if (!countries.length) return;
    setupProjectionAndPaths();
    fitAreaView(currentArea, false);
  });

  initTheme();
  initFont();
  init();
})();
