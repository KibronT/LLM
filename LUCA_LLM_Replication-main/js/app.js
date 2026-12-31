/* ==========================================================
   app.js — wires the page together: sidebar, chats, composer,
   topic browser, theme, and the status pill.

   Chats live in memory only. Nothing the visitor types is
   written to storage or sent to a server in local mode.
   ========================================================== */

(function () {

    "use strict";

    var LUCA = window.LUCA;
    var CONFIG = LUCA.CONFIG;
    var R = LUCA.render;

    var $ = function (id) { return document.getElementById(id); };

    var ui = {
        app: $("app"),
        scrim: $("scrim"),
        stage: $("stage"),
        threadScroll: $("threadScroll"),
        thread: $("thread"),
        form: $("composerForm"),
        input: $("composerInput"),
        send: $("sendButton"),
        starters: $("starters"),
        timeline: $("timeline"),
        chatList: $("chatList"),
        chatListEmpty: $("chatListEmpty"),
        resourceList: $("resourceList"),
        chatTitle: $("chatTitle"),
        pill: $("engineStatus"),
        pillText: $("engineStatusText"),
        topicsDialog: $("topicsDialog"),
        topicsBody: $("topicsBody"),
        topicsFilter: $("topicsFilter"),
        aboutDialog: $("aboutDialog"),
        aboutState: $("aboutState"),
        aboutFine: $("aboutFine")
    };

    var state = {
        chats: [],          // { id, title, turns: [{ role, text } | { role, response }] }
        current: null,
        busy: false,
        generation: 0
    };

    var narrow = window.matchMedia("(max-width: 860px)");

    /* ---------------- Status pill ---------------- */

    function setStatus(text, pillState) {
        ui.pillText.textContent = text;
        ui.pill.dataset.state = pillState;
    }

    function describeEngine(status, detail) {
        var model = CONFIG.model;

        if (status === "ready") {
            setStatus("Smart search on", "ready");
            ui.aboutState.textContent = "Smart search is on. Questions are matched by meaning, so everyday wording works.";
        } else if (status === "loading") {
            setStatus("Warming up…", "loading");
            ui.aboutState.textContent = (detail || "Loading the language model…") +
                " You can ask now; keyword matching is used until it is ready.";
        } else {
            setStatus("Keyword search", "off");
            ui.aboutState.textContent = (detail ? detail + " " : "") +
                "Keyword matching is in use. It still works, but it is stricter about wording.";
        }

        ui.aboutFine.textContent = "Model: " + model.id + " (a distilled BERT sentence-embedding model, about 23 MB), " +
            "run in this tab with Transformers.js. Your questions are not sent anywhere. " +
            "Knowledge base: " + LUCA.KB.entries.length + " topics, checked against census.gov on " +
            LUCA.KB.checked + ".";
    }

    /* ---------------- Sidebar ---------------- */

    function closeSidebar() {
        if (narrow.matches) {
            ui.app.classList.remove("sidebar-open");
            ui.scrim.hidden = true;
        } else {
            ui.app.classList.add("sidebar-collapsed");
        }
    }

    function openSidebar() {
        if (narrow.matches) {
            ui.app.classList.add("sidebar-open");
            ui.scrim.hidden = false;
        } else {
            ui.app.classList.remove("sidebar-collapsed");
        }
    }

    function dismissDrawer() {
        if (narrow.matches) { closeSidebar(); }
    }

    function renderChatList() {
        ui.chatList.replaceChildren();
        ui.chatListEmpty.hidden = state.chats.length > 0;

        state.chats.slice().reverse().forEach(function (chat) {
            var item = R.el("li");
            var button = R.el("button", "chat-item", chat.title);

            button.type = "button";
            button.title = chat.title;

            if (chat === state.current) {
                button.setAttribute("aria-current", "true");
            }

            button.addEventListener("click", function () {
                openChat(chat);
                dismissDrawer();
            });

            item.appendChild(button);
            ui.chatList.appendChild(item);
        });
    }

    function renderResources() {
        LUCA.KB.resources.forEach(function (resource) {
            var item = R.el("li");
            var link = R.link(resource.title, resource.url, "resource-link");

            link.appendChild(R.el("small", "", resource.kind));
            item.appendChild(link);
            ui.resourceList.appendChild(item);
        });
    }

    /* ---------------- Welcome screen ---------------- */

    function renderStarters() {
        LUCA.KB.starters.forEach(function (starter) {
            var button = R.el("button", "starter");
            button.type = "button";
            button.append(
                R.el("span", "starter-topic", starter.topic),
                R.el("span", "starter-question", starter.question)
            );
            button.addEventListener("click", function () { ask(starter.question); });
            ui.starters.appendChild(button);
        });

        LUCA.KB.timeline.forEach(function (item) {
            var span = R.el("span");
            span.append(R.el("b", "", item.label), document.createTextNode(" " + item.when));
            ui.timeline.appendChild(span);
        });

        ui.timeline.hidden = LUCA.KB.timeline.length === 0;
    }

    /* ---------------- Topic browser ---------------- */

    function renderTopics(filter) {
        var needle = LUCA.text.normalize(filter || "");
        var shown = 0;

        ui.topicsBody.replaceChildren();

        LUCA.KB.sections.forEach(function (section) {
            var entries = LUCA.KB.entries.filter(function (entry) {
                if (entry.section !== section.id) { return false; }
                if (!needle) { return true; }
                var haystack = LUCA.text.normalize([entry.q].concat(entry.alt || []).join(" "));
                return needle.split(" ").every(function (word) { return haystack.indexOf(word) !== -1; });
            });

            if (!entries.length) { return; }

            var block = R.el("section", "topic-section");
            block.appendChild(R.el("h3", "", section.title));

            entries.forEach(function (entry) {
                var row = R.el("button", "topic-row");
                row.type = "button";
                row.appendChild(R.el("span", "", entry.q));

                if (/^faq-/.test(entry.id)) {
                    row.appendChild(R.el("small", "", "FAQ " + entry.id.slice(4)));
                }

                row.addEventListener("click", function () {
                    ui.topicsDialog.close();
                    dismissDrawer();
                    ask(entry.q, entry.id);
                });

                block.appendChild(row);
                shown++;
            });

            ui.topicsBody.appendChild(block);
        });

        if (!shown) {
            ui.topicsBody.appendChild(R.el("p", "topic-none",
                "No topic matches that. Close this and ask your question in the chat instead."));
        }
    }

    /* ---------------- Chats ---------------- */

    function showStage(mode) {
        ui.stage.dataset.state = mode;
    }

    function newChat() {
        state.generation++;
        state.busy = false;
        state.current = null;

        ui.thread.replaceChildren();
        ui.chatTitle.textContent = "2030 LUCA";
        showStage("empty");
        renderChatList();

        ui.input.value = "";
        resizeInput();
        updateSend();
        ui.input.focus();
    }

    var handlers = {
        onPick: function (id, question) { ask(question, id); }
    };

    function openChat(chat) {
        state.generation++;
        state.busy = false;
        state.current = chat;

        ui.thread.replaceChildren();

        chat.turns.forEach(function (turn) {
            ui.thread.appendChild(turn.role === "user"
                ? R.userTurn(turn.text)
                : R.assistantTurn(turn.response, handlers, { animate: false }));
        });

        ui.chatTitle.textContent = chat.title;
        showStage("chat");
        renderChatList();
        updateSend();
        ui.threadScroll.scrollTop = ui.threadScroll.scrollHeight;
    }

    function lastAnswered(chat) {
        for (var i = chat.turns.length - 1; i >= 0; i--) {
            var turn = chat.turns[i];
            if (turn.role === "assistant" && turn.response.entryId) {
                return { lastEntryId: turn.response.entryId, lastQuestion: chat.turns[i - 1].text };
            }
        }
        return null;
    }

    function wait(ms) {
        return new Promise(function (resolve) { setTimeout(resolve, ms); });
    }

    /* Ask a question. If entryId is given (topic browser, follow-up
       button) the answer is already known and no matching is needed. */
    async function ask(rawQuestion, entryId) {
        var question = String(rawQuestion).trim().slice(0, CONFIG.maxQuestionLength);

        if (!question || state.busy) { return; }

        state.busy = true;

        if (!state.current) {
            state.current = { id: Date.now(), title: question, turns: [] };
            state.chats.push(state.current);
            ui.chatTitle.textContent = question;
            renderChatList();
        }

        var chat = state.current;
        var generation = state.generation;
        var context = lastAnswered(chat);

        showStage("chat");

        var asked = R.userTurn(question);
        var indicator = R.thinking("Searching the LUCA materials");

        chat.turns.push({ role: "user", text: question });
        ui.thread.append(asked, indicator);

        ui.input.value = "";
        resizeInput();
        updateSend();
        ui.threadScroll.scrollTop = ui.threadScroll.scrollHeight;

        var response;

        try {
            var results = await Promise.all([
                entryId ? LUCA.engine.answerFor(entryId) : LUCA.engine.answer(question, context),
                wait(CONFIG.minThinkingMs)
            ]);
            response = results[0];
        } catch (error) {
            console.warn("Answer failed:", error);
            response = {
                kind: "chat",
                body: "Something went wrong while looking that up. Please try again.",
                sources: [],
                related: []
            };
        }

        chat.turns.push({ role: "assistant", response: response });

        /* The visitor moved to another chat while this was running. */
        if (generation !== state.generation) { return; }

        indicator.remove();
        ui.thread.appendChild(R.assistantTurn(response, handlers));

        /* Put the question at the top so a long answer reads from its start. */
        ui.threadScroll.scrollTo({ top: asked.offsetTop - 12, behavior: "smooth" });

        state.busy = false;
        updateSend();

        if (!narrow.matches) { ui.input.focus(); }
    }

    /* ---------------- Composer ---------------- */

    function resizeInput() {
        ui.input.style.height = "auto";
        ui.input.style.height = Math.min(ui.input.scrollHeight, 200) + "px";
    }

    function updateSend() {
        ui.send.disabled = state.busy || !ui.input.value.trim();
    }

    /* ---------------- Events ---------------- */

    function bind() {
        ui.form.addEventListener("submit", function (event) {
            event.preventDefault();
            ask(ui.input.value);
        });

        ui.input.addEventListener("input", function () {
            resizeInput();
            updateSend();
        });

        ui.input.addEventListener("keydown", function (event) {
            /* Enter sends, Shift+Enter adds a line. Ignore Enter while an
               input method editor is composing characters. */
            if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
                event.preventDefault();
                if (!ui.send.disabled) { ask(ui.input.value); }
            }
        });

        $("newChat").addEventListener("click", function () { startNew(); dismissDrawer(); });
        $("newChatTop").addEventListener("click", startNew);
        $("sidebarClose").addEventListener("click", closeSidebar);
        $("sidebarOpen").addEventListener("click", openSidebar);
        ui.scrim.addEventListener("click", closeSidebar);

        $("openTopics").addEventListener("click", function () {
            ui.topicsFilter.value = "";
            renderTopics("");
            ui.topicsDialog.showModal();
        });

        ui.topicsFilter.addEventListener("input", function () {
            renderTopics(ui.topicsFilter.value);
        });

        ui.pill.addEventListener("click", function () { ui.aboutDialog.showModal(); });

        document.querySelectorAll("dialog").forEach(function (dialog) {
            dialog.querySelector("[data-close-dialog]").addEventListener("click", function () {
                dialog.close();
            });

            /* Click on the dimmed area outside the sheet closes it. */
            dialog.addEventListener("click", function (event) {
                if (event.target === dialog) { dialog.close(); }
            });
        });

        $("themeToggle").addEventListener("click", function () {
            var root = document.documentElement;
            var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
            root.setAttribute("data-theme", next);
            try { localStorage.setItem("luca-theme", next); } catch (error) { /* storage blocked */ }
        });

        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape" && ui.app.classList.contains("sidebar-open")) {
                closeSidebar();
            }
        });

        narrow.addEventListener("change", function () {
            ui.app.classList.remove("sidebar-open", "sidebar-collapsed");
            ui.scrim.hidden = true;
        });
    }

    /* ---------------- Start ---------------- */

    function startCopilot() {
        LUCA.copilot.start({
            stage: ui.stage,
            live: $("liveWorkspace"),
            panel: $("connectionPanel"),
            panelTitle: $("connectionTitle"),
            panelText: $("connectionDescription"),
            retry: $("retryButton"),
            setStatus: setStatus,
            setTitle: function (text) { ui.chatTitle.textContent = text; }
        });
    }

    function startNew() {
        if (CONFIG.mode === "copilot") { startCopilot(); } else { newChat(); }
    }

    function start() {
        renderResources();
        bind();

        if (CONFIG.mode === "copilot") {
            $("retryButton").addEventListener("click", startCopilot);
            $("openTopics").hidden = true;
            ui.aboutState.textContent = "This page is connected to a Copilot Studio agent, which retrieves documents and writes the answers.";
            startCopilot();
            return;
        }

        renderStarters();
        LUCA.engine.init();
        LUCA.semantic.onStatus(describeEngine);
        LUCA.semantic.init();
        updateSend();

        if (!narrow.matches) { ui.input.focus(); }
    }

    start();

})();
