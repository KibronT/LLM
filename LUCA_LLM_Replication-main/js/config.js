/* ==========================================================
   config.js — the one file to edit when switching modes.

   Never put API keys, passwords, Direct Line secrets or
   restricted documents in this file: everything here is
   visible to anyone who can open the page.
   ========================================================== */

window.LUCA = window.LUCA || {};

window.LUCA.CONFIG = {

    /*
     * "local"   — answers come from data/knowledge-base.js, matched by a
     *             small language model that runs in the visitor's browser.
     *             Works with no server and no account.
     *
     * "copilot" — hands the conversation to a published Microsoft
     *             Copilot Studio agent (see js/copilot.js).
     */
    mode: "local",

    /* ---------- Local assistant ---------- */

    model: {
        /* Set to false to use keyword matching only (no downloads at all). */
        enabled: true,

        /* Transformers.js, pinned. Loaded only when the page opens. */
        library: "https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.4.0",

        /* A 23 MB sentence-embedding model from the BERT family (MiniLM).
           Downloaded once from the Hugging Face Hub, then cached by the browser.
           Changing id, dtype or pooling means rebuilding data/kb-embeddings.js
           with tools/build-embeddings.html. */
        id: "Xenova/all-MiniLM-L6-v2",
        dtype: "q8",
        pooling: "mean",

        /* Some models want a prefix on the question (bge, e5, nomic). */
        queryPrefix: "",

        /* Give up on the download after this long and stay on keywords. */
        loadTimeoutMs: 60000
    },

    /* How sure the assistant must be. Tuned with tools/evaluate.html. */
    thresholds: {
        /* With the language model loaded (blend of meaning + keywords). */
        answer: 0.52,
        closest: 0.4,

        /* Keyword matching only. */
        keywordAnswer: 0.5,
        keywordClosest: 0.34
    },

    /* Shortest time the "searching" indicator stays up, so replies
       do not flash in faster than the eye can follow. */
    minThinkingMs: 420,

    maxQuestionLength: 2000,

    /* ---------- Copilot Studio (optional) ---------- */

    copilot: {
        /* Copilot Studio > Agent > Channels > Mobile app > Token Endpoint.
           A token endpoint URL, never a Direct Line secret.
           Agents in GCC / GCC High use *.api.powerva.microsoft.us hosts. */
        tokenEndpoint: "",

        /* Recommended for production: your own same-origin endpoint that
           returns { "token": "...", "domain": "https://.../v3/directline" }. */
        tokenBroker: "",

        /* Pin a reviewed version and host it yourself for production. */
        webChatScript: "https://cdn.botframework.com/botframework-webchat/latest/webchat.js",

        requestTimeoutMs: 20000
    }
};
