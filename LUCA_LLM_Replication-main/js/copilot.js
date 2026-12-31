/* ==========================================================
   copilot.js — optional live mode.

   Used only when CONFIG.mode is "copilot". Connects the page to
   a published Microsoft Copilot Studio agent through Direct Line
   and lets Microsoft Web Chat draw the conversation. In this
   mode the agent, not this site, retrieves documents and writes
   the answers.

   Microsoft's documented flow:
     1. Ask for the regional channel settings.
     2. Ask for a short-lived Direct Line token.
     3. Open the conversation against the regional endpoint.

   https://learn.microsoft.com/en-us/microsoft-copilot-studio/publication-connect-bot-to-custom-application
   ========================================================== */

(function () {

    "use strict";

    var LUCA = window.LUCA = window.LUCA || {};

    var state = {
        generation: 0,
        directLine: null,
        subscriptions: [],
        webChatLoading: null,
        ui: null
    };

    function settings() {
        return LUCA.CONFIG.copilot;
    }

    function httpsUrl(value) {
        try {
            var url = new URL(value);
            return url.protocol === "https:" ? url.href : null;
        } catch (error) {
            return null;
        }
    }

    async function fetchJson(url, options) {
        var controller = new AbortController();
        var timer = setTimeout(function () { controller.abort(); }, settings().requestTimeoutMs);

        try {
            var response = await fetch(url, Object.assign({}, options, {
                signal: controller.signal,
                cache: "no-store",
                referrerPolicy: "no-referrer",
                headers: Object.assign({ Accept: "application/json" }, options && options.headers)
            }));

            if (!response.ok) {
                throw new Error("Connection request failed: HTTP " + response.status);
            }

            return await response.json();
        } finally {
            clearTimeout(timer);
        }
    }

    /* Microsoft Web Chat is fetched only in this mode. */
    function loadWebChat() {
        if (window.WebChat) { return Promise.resolve(window.WebChat); }
        if (state.webChatLoading) { return state.webChatLoading; }

        state.webChatLoading = new Promise(function (resolve, reject) {
            var script = document.createElement("script");
            var timer;

            function fail() {
                clearTimeout(timer);
                script.remove();
                state.webChatLoading = null;
                reject(new Error("Microsoft Web Chat could not load."));
            }

            script.src = settings().webChatScript;
            script.async = true;
            script.crossOrigin = "anonymous";
            script.onerror = fail;
            script.onload = function () {
                clearTimeout(timer);
                if (window.WebChat) { resolve(window.WebChat); } else { fail(); }
            };

            timer = setTimeout(fail, settings().requestTimeoutMs);
            document.head.append(script);
        });

        return state.webChatLoading;
    }

    async function getConnection() {
        var config = settings();

        /* Option A: your organisation's own token broker (recommended for production). */
        if (config.tokenBroker) {
            var brokerUrl = new URL(config.tokenBroker, window.location.href);

            if (brokerUrl.origin !== window.location.origin) {
                throw new Error("Configure a same-origin token broker.");
            }

            var brokered = await fetchJson(brokerUrl.href, { credentials: "same-origin" });

            if (typeof brokered.token !== "string" || !brokered.token || !httpsUrl(brokered.domain)) {
                throw new Error("The token broker returned an invalid response.");
            }

            return { token: brokered.token, domain: brokered.domain };
        }

        /* Option B: Copilot Studio's token endpoint, for an approved test agent. */
        if (!config.tokenEndpoint.trim()) {
            throw new Error("The Copilot Studio token endpoint has not been configured.");
        }

        var endpoint = new URL(config.tokenEndpoint);

        if (endpoint.protocol !== "https:") {
            throw new Error("The Copilot endpoint must use HTTPS.");
        }

        var apiVersion = endpoint.searchParams.get("api-version");

        if (!apiVersion) {
            throw new Error("The token endpoint is missing its api-version parameter. Copy the complete URL from Copilot Studio.");
        }

        /* Discover the regional Direct Line service rather than assuming
           the commercial-cloud address (GCC and GCC High differ). */
        var regional = new URL("/powervirtualagents/regionalchannelsettings", endpoint.origin);
        regional.searchParams.set("api-version", apiVersion);

        var results = await Promise.all([fetchJson(regional.href), fetchJson(endpoint.href)]);
        var channel = results[0];
        var credentials = results[1];
        var base = channel.channelUrlsById && channel.channelUrlsById.directline;

        if (!httpsUrl(base)) {
            throw new Error("Microsoft did not return a valid regional Direct Line URL.");
        }

        if (typeof credentials.token !== "string" || !credentials.token) {
            throw new Error("Microsoft did not return a usable conversation token.");
        }

        base = base.replace(/\/+$/, "");

        return {
            token: credentials.token,
            domain: /\/v3\/directline$/.test(base) ? base : base + "/v3/directline"
        };
    }

    /* Web Chat colours are read from the page's CSS variables so the
       live chat follows the same theme as the rest of the site. */
    function webChatStyle() {
        var css = getComputedStyle(document.documentElement);
        var v = function (name) { return css.getPropertyValue(name).trim(); };

        return {
            backgroundColor: v("--bg"),
            accent: v("--accent"),
            primaryFont: v("--font"),
            bubbleBackground: v("--bg"),
            bubbleBorderWidth: 0,
            bubbleTextColor: v("--ink"),
            bubbleFromUserBackground: v("--sidebar"),
            bubbleFromUserBorderWidth: 0,
            bubbleFromUserBorderRadius: 18,
            bubbleFromUserTextColor: v("--ink"),
            bubbleMaxWidth: 620,
            paddingRegular: 14,
            hideUploadButton: true,
            botAvatarInitials: "",
            sendBoxBackground: v("--surface"),
            sendBoxBorderTop: "1px solid " + v("--line"),
            sendBoxHeight: 60,
            sendBoxTextColor: v("--ink"),
            sendBoxPlaceholderColor: v("--muted"),
            sendBoxButtonColor: v("--accent"),
            sendBoxButtonColorOnHover: v("--accent-hover"),
            sendBoxTextWrap: true,
            suggestedActionBackgroundColor: v("--surface"),
            suggestedActionBorderColor: v("--line"),
            suggestedActionBorderRadius: 999,
            suggestedActionTextColor: v("--accent"),
            timestampColor: v("--muted")
        };
    }

    function dispose() {
        state.subscriptions.forEach(function (subscription) {
            if (subscription && typeof subscription.unsubscribe === "function") {
                subscription.unsubscribe();
            }
        });

        state.subscriptions = [];

        if (state.directLine) {
            try { state.directLine.end(); } catch (error) { /* already closed */ }
            state.directLine = null;
        }

        /* Replace the host rather than reuse a mounted React container. */
        var old = document.getElementById("webchat");
        var fresh = old.cloneNode(false);
        old.replaceWith(fresh);
    }

    function showPanel(title, description, retry) {
        var ui = state.ui;
        ui.stage.hidden = true;
        ui.live.hidden = true;
        ui.panel.hidden = false;
        ui.panelTitle.textContent = title;
        ui.panelText.textContent = description;
        ui.retry.hidden = !retry;
    }

    /* ui: { stage, live, panel, panelTitle, panelText, retry,
             setStatus(text, state), setTitle(text) } */
    async function start(ui) {
        state.ui = ui || state.ui;
        ui = state.ui;

        var generation = ++state.generation;

        dispose();
        ui.setTitle("2030 LUCA");
        ui.setStatus("Connecting…", "loading");
        showPanel("Connecting", "Opening a conversation with the LUCA assistant.", false);

        try {
            var loaded = await Promise.all([loadWebChat(), getConnection()]);

            if (generation !== state.generation) { return; }

            var WebChat = loaded[0];
            var connection = loaded[1];

            var directLine = WebChat.createDirectLine({
                token: connection.token,
                domain: connection.domain
            });

            state.directLine = directLine;

            /* Use the first question as the chat title. Nothing is stored. */
            var titled = false;
            var store = WebChat.createStore({}, function () {
                return function (next) {
                    return function (action) {
                        var activity = action.payload && action.payload.activity;

                        if (!titled && generation === state.generation &&
                            action.type === "DIRECT_LINE/POST_ACTIVITY" &&
                            activity && activity.type === "message" &&
                            typeof activity.text === "string") {
                            titled = true;
                            ui.setTitle(activity.text);
                        }

                        return next(action);
                    };
                };
            });

            ui.stage.hidden = true;
            ui.panel.hidden = true;
            ui.live.hidden = false;

            /* Direct Line status: 0 uninitialised, 1 connecting, 2 online,
               3 token expired, 4 failed, 5 ended. */
            state.subscriptions.push(directLine.connectionStatus$.subscribe(function (status) {
                if (generation !== state.generation) { return; }

                if (status < 2) {
                    ui.setStatus("Connecting…", "loading");
                } else if (status === 2) {
                    ui.setStatus("Connected", "ready");
                } else if (status === 3) {
                    ui.setStatus("Session expired", "off");
                    showPanel("Session expired", "Start a new chat to reconnect.", true);
                } else if (status === 4) {
                    ui.setStatus("Not connected", "off");
                    showPanel("Unable to connect", "Check the agent’s publishing, authentication and network settings.", true);
                } else {
                    ui.setStatus("Ended", "off");
                    showPanel("Conversation ended", "Start a new chat to continue.", true);
                }
            }));

            WebChat.renderWebChat({
                directLine: directLine,
                store: store,
                locale: "en-US",
                styleOptions: webChatStyle()
            }, document.getElementById("webchat"));

        } catch (error) {
            if (generation !== state.generation) { return; }

            dispose();
            ui.setStatus("Not connected", "off");

            /* Generic guidance only: never show tokens or raw service replies. */
            showPanel(
                "Unable to connect",
                "Check that the Copilot Studio agent is published, the token endpoint is set in js/config.js, and custom website connections are allowed in your environment.",
                true
            );

            console.warn("Copilot connection failed:", error.name);
        }
    }

    LUCA.copilot = { start: start };

})();
