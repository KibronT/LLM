/* ==========================================================
   semantic-search.js — matching by meaning.

   Loads a small sentence-embedding model (a distilled BERT,
   "MiniLM") with Transformers.js and runs it inside the
   browser tab. Every passage in the knowledge base has a
   vector; a question is turned into a vector the same way and
   compared with all of them. Nothing the visitor types leaves
   the page.

   Passage vectors are normally read from data/kb-embeddings.js
   (built once with tools/build-embeddings.html). If that file
   is missing or out of date they are computed here instead,
   which just takes a few seconds longer on first load.
   ========================================================== */

(function () {

    "use strict";

    var LUCA = window.LUCA = window.LUCA || {};

    var state = {
        status: "off",          // off | loading | ready | failed
        detail: "",
        extractor: null,
        passages: [],
        vectors: null,          // Float32Array, passages.length × dims, unit length
        dims: 0,
        listeners: []
    };

    function setStatus(status, detail) {
        state.status = status;
        state.detail = detail || "";
        state.listeners.forEach(function (listener) {
            listener(status, state.detail);
        });
    }

    function onStatus(listener) {
        state.listeners.push(listener);
        listener(state.status, state.detail);
    }

    function pause() {
        return new Promise(function (resolve) { setTimeout(resolve, 0); });
    }

    /* ---------- Stored vectors (int8, base64) ---------- */

    function decodeStored(stored, count) {
        var binary = atob(stored.vectors);
        var dims = stored.dims;

        if (binary.length !== count * dims) { return null; }

        var out = new Float32Array(binary.length);
        var row, i, value, norm;

        for (row = 0; row < count; row++) {
            norm = 0;
            for (i = 0; i < dims; i++) {
                value = binary.charCodeAt(row * dims + i);
                if (value > 127) { value -= 256; }
                out[row * dims + i] = value;
                norm += value * value;
            }
            norm = Math.sqrt(norm) || 1;
            for (i = 0; i < dims; i++) {
                out[row * dims + i] /= norm;
            }
        }

        return out;
    }

    function encodeForStorage(vectors) {
        var chars = new Array(vectors.length);

        for (var i = 0; i < vectors.length; i++) {
            var value = Math.max(-127, Math.min(127, Math.round(vectors[i] * 127)));
            chars[i] = String.fromCharCode(value < 0 ? value + 256 : value);
        }

        return btoa(chars.join(""));
    }

    /* ---------- Model ---------- */

    async function loadExtractor(model) {
        var library = await import(model.library);

        library.env.allowLocalModels = false;

        /* The Cache API is missing on some file:// pages. */
        if (typeof caches === "undefined") {
            library.env.useBrowserCache = false;
        }

        return library.pipeline("feature-extraction", model.id, { dtype: model.dtype });
    }

    /* The model was never taught the word "LUCA", and an unknown word
       drags every sentence containing it towards every other one. Both
       questions and passages get the same neutral wording instead. */
    function neutral(text) {
        return text.replace(/\b(?:the )?(?:2030 )?LUCA\b(?! (?:Liaison|Reviewer|Response|Review|Prep|Wizard|Geocoder|Submission|Closeout))/gi, "the program");
    }

    async function embed(texts) {
        var model = LUCA.CONFIG.model;
        var output = await state.extractor(texts.map(neutral), { pooling: model.pooling, normalize: true });
        state.dims = output.dims[output.dims.length - 1];
        return output.data;
    }

    async function embedAllPassages(onProgress) {
        var batchSize = 8;
        var all = null;

        for (var start = 0; start < state.passages.length; start += batchSize) {
            var batch = state.passages.slice(start, start + batchSize).map(function (p) {
                return p.text;
            });

            var data = await embed(batch);

            if (!all) { all = new Float32Array(state.passages.length * state.dims); }
            all.set(data, start * state.dims);

            if (onProgress) { onProgress(Math.min(start + batchSize, state.passages.length), state.passages.length); }

            /* Let the page breathe between batches. */
            await pause();
        }

        return all;
    }

    function withTimeout(promise, ms) {
        return Promise.race([
            promise,
            new Promise(function (resolve, reject) {
                setTimeout(function () { reject(new Error("timeout")); }, ms);
            })
        ]);
    }

    async function init(options) {
        var model = LUCA.CONFIG.model;

        state.passages = LUCA.text.allPassages(LUCA.KB);

        if (!model.enabled) {
            setStatus("off");
            return;
        }

        setStatus("loading", "Loading language model…");

        try {
            var stored = LUCA.KB_EMBEDDINGS;
            var ignoreStored = options && options.ignoreStored;

            if (!ignoreStored && stored &&
                stored.fingerprint === LUCA.text.fingerprint(state.passages, model)) {
                state.vectors = decodeStored(stored, state.passages.length);
                state.dims = stored.dims;
            }

            state.extractor = await withTimeout(loadExtractor(model), model.loadTimeoutMs);

            if (!state.vectors) {
                state.vectors = await embedAllPassages(function (done, total) {
                    setStatus("loading", "Reading the LUCA materials… " + Math.round(100 * done / total) + "%");
                });
            } else {
                /* Warm the model so the first real question is fast. */
                await embed(["warm up"]);
            }

            setStatus("ready");

        } catch (error) {
            state.extractor = null;
            setStatus("failed", error && error.message === "timeout"
                ? "The language model took too long to download."
                : "The language model could not be loaded.");

            console.warn("Semantic search unavailable:", error && error.message);
        }
    }

    /* For each entry: the best cosine similarity against its question
       wordings, and against its answer passages. */
    async function search(question) {
        if (state.status !== "ready") { return null; }

        var query = await embed([(LUCA.CONFIG.model.queryPrefix || "") + question]);
        var dims = state.dims;
        var count = LUCA.KB.entries.length;
        var byQuestion = new Float32Array(count).fill(-1);
        var byAnswer = new Float32Array(count).fill(-1);

        for (var p = 0; p < state.passages.length; p++) {
            var dot = 0;
            var offset = p * dims;

            for (var i = 0; i < dims; i++) {
                dot += query[i] * state.vectors[offset + i];
            }

            var passage = state.passages[p];
            var target = passage.kind === "q" ? byQuestion : byAnswer;

            if (dot > target[passage.entry]) { target[passage.entry] = dot; }
        }

        return { question: byQuestion, answer: byAnswer };
    }

    LUCA.semantic = {
        init: init,
        search: search,
        onStatus: onStatus,
        status: function () { return state.status; },

        /* Used by tools/build-embeddings.html */
        exportStored: function () {
            var model = LUCA.CONFIG.model;
            return {
                model: model.id,
                dtype: model.dtype,
                pooling: model.pooling,
                dims: state.dims,
                count: state.passages.length,
                fingerprint: LUCA.text.fingerprint(state.passages, model),
                vectors: encodeForStorage(state.vectors)
            };
        }
    };

})();
