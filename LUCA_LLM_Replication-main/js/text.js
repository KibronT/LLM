/* ==========================================================
   text.js — plain-text helpers shared by the search code:
   tokenising, light stemming, everyday-word → LUCA-word
   expansion, typo distance, and how the knowledge base is cut
   into passages for the language model.
   ========================================================== */

(function () {

    "use strict";

    var LUCA = window.LUCA = window.LUCA || {};

    var STOPWORDS = new Set((
        "a an the and or but if then so of to in on at by for from with without into onto over under " +
        "is are was were be been being am do does did doing done have has had having will would shall " +
        "should can could may might must i me my mine we us our ours you your yours he she it its they " +
        "them their this that these those there here what which who whom whose when where why how " +
        "about as not no yes any some all each every either neither both more most much many few such " +
        "than too very just also only own same again once please tell know need want get got give " +
        "make let say said like thing things something anything way ok okay hi hello hey thanks thank " +
        "happen happens going go goes work works use using used really actually exactly " +
        "luca census bureau 2030 s t d ll re ve m"
    ).split(" "));

    /* Words a visitor might use → the wording used in the LUCA materials.
       Added to the query; nothing is removed. Keep this list short: the
       language model handles most rephrasing by itself. */
    var EXPANSIONS = {
        apartment: "multi unit housing", apartments: "multi unit housing",
        condo: "multi unit housing", condos: "multi unit housing",
        duplex: "multi unit housing", multifamily: "multi unit housing",
        dorm: "group quarters", dorms: "group quarters", dormitory: "group quarters",
        dormitories: "group quarters", prison: "group quarters", jail: "group quarters",
        barracks: "group quarters", shelter: "group quarters",
        campground: "transitory location", campgrounds: "transitory location",
        marina: "transitory location", hotel: "transitory location",
        motel: "transitory location", rv: "transitory location",
        lat: "latitude", lon: "longitude", lng: "longitude",
        gps: "latitude longitude coordinates", xy: "latitude longitude coordinates",
        geoid: "block_geoid", due: "deadline", cutoff: "deadline",
        signup: "register", enroll: "register", enrol: "register", join: "participate",
        eligible: "participate eligible", qualify: "participate eligible",
        town: "township city", village: "city incorporated place", borough: "city incorporated place",
        tribe: "tribal nations", tribes: "tribal nations", parish: "county",
        csv: "file format pipe delimited", excel: "file format template",
        spreadsheet: "file format template", shapefile: "shapefiles",
        mismatch: "differences discrepancies", discrepancy: "differences",
        staff: "resources", budget: "resources funding", money: "funding",
        grant: "funding", paid: "funding", mandatory: "required", voluntary: "required",
        optional: "required", law: "legal authorizes", statute: "legal authorizes",
        privacy: "confidentiality", secret: "confidentiality", confidential: "confidentiality",
        timeline: "dates schedule", schedule: "dates", phone: "contact", email: "contact",
        helpdesk: "contact", webinar: "training", webinars: "training", tutorial: "training",
        software: "tools", gis: "tools geographic information system",
        basement: "hidden housing unit", attic: "hidden housing unit", garage: "accessory dwelling unit"
    };

    /* Families of words that should count as the same word. */
    var ROOTS = [
        "particip", "eligib", "regist", "geocod", "submi", "collab", "defin", "differ",
        "accura", "resid", "prepar", "confid", "locat", "coordinat", "includ", "verif",
        "updat", "delet", "modif", "review", "transit", "jurisd", "govern", "compar",
        "requir", "discrep", "train", "invit", "appeal", "deadlin", "liaison", "struct",
        "format", "author", "destr", "feedback", "templat", "fund", "contact"
    ];

    function normalize(text) {
        return String(text)
            .toLowerCase()
            .replace(/[\u2018\u2019]/g, "'")
            .replace(/lat\s*\/\s*long?\b/g, "latitude longitude")
            .replace(/multi[\s-]?unit/g, "multi unit")
            .replace(/sign(ing)?[\s-]up/g, "register")
            .replace(/[^a-z0-9_]+/g, " ")
            .trim();
    }

    function stem(word) {
        var i, root;

        for (i = 0; i < ROOTS.length; i++) {
            root = ROOTS[i];
            if (word.length >= root.length && word.lastIndexOf(root, 0) === 0) {
                return root;
            }
        }

        if (word.length > 4) {
            if (/ies$/.test(word)) { return word.slice(0, -3) + "y"; }
            if (/sses$/.test(word)) { return word.slice(0, -2); }
            if (/(ches|shes|xes|zes)$/.test(word)) { return word.slice(0, -2); }
            if (/ing$/.test(word) && word.length > 6) { return word.slice(0, -3); }
            if (/ed$/.test(word) && word.length > 5) { return word.slice(0, -2); }
            if (/s$/.test(word) && !/(ss|us|is)$/.test(word)) { return word.slice(0, -1); }
        }

        return word;
    }

    /* Returns stemmed content words. With { expand: true } everyday words
       are widened to LUCA vocabulary first (used for questions only);
       pass { vocab: Set } so widened words unknown to the materials drop out. */
    function tokenize(text, options) {
        var words = normalize(text).split(" ");
        var out = [];

        words.forEach(function (word) {
            if (!word) { return; }

            if (options && options.correct && !STOPWORDS.has(word) && !EXPANSIONS[word]) {
                word = options.correct(word);
            }

            var expanded = false;

            if (options && options.expand && EXPANSIONS[word]) {
                expanded = true;
                EXPANSIONS[word].split(" ").forEach(function (extra) {
                    out.push(stem(extra));
                });
            }

            if (STOPWORDS.has(word) || (word.length < 2 && !/\d/.test(word))) { return; }

            /* An everyday word that was widened and does not itself appear
               in the materials ("dorm") would only count against a match. */
            if (expanded && options.vocab && !options.vocab.has(stem(word))) { return; }

            out.push(stem(word));
        });

        return out;
    }

    /* Edit distance with an early exit, for forgiving typos. */
    function editDistance(a, b, max) {
        if (Math.abs(a.length - b.length) > max) { return max + 1; }

        var prev = [], curr = [], i, j, best;

        for (j = 0; j <= b.length; j++) { prev[j] = j; }

        for (i = 1; i <= a.length; i++) {
            curr = [i];
            best = i;

            for (j = 1; j <= b.length; j++) {
                curr[j] = Math.min(
                    prev[j] + 1,
                    curr[j - 1] + 1,
                    prev[j - 1] + (a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1)
                );
                if (curr[j] < best) { best = curr[j]; }
            }

            if (best > max) { return max + 1; }
            prev = curr;
        }

        return prev[b.length];
    }

    /* Strip the light formatting used in answers down to plain words. */
    function plain(markup) {
        return String(markup)
            .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
            .replace(/\*\*|`/g, "")
            .replace(/^- /gm, "")
            .replace(/\s+/g, " ")
            .trim();
    }

    /* The pieces of one entry that get compared with a question:
       the question itself, its alternative wordings, and the answer
       cut into passages of roughly 60 words. */
    function passagesFor(entry) {
        var list = [{ kind: "q", text: entry.q }];

        (entry.alt || []).forEach(function (alt) {
            list.push({ kind: "q", text: alt });
        });

        var blocks = entry.a.split(/\n+/).map(plain).filter(Boolean);
        var buffer = "";

        blocks.forEach(function (block) {
            if (buffer && (buffer + " " + block).split(" ").length > 70) {
                list.push({ kind: "a", text: buffer });
                buffer = block;
            } else {
                buffer = buffer ? buffer + " " + block : block;
            }
        });

        if (buffer) { list.push({ kind: "a", text: buffer }); }

        return list;
    }

    /* Every passage in the knowledge base, in a fixed order. */
    function allPassages(kb) {
        var list = [];

        kb.entries.forEach(function (entry, entryIndex) {
            passagesFor(entry).forEach(function (passage) {
                list.push({ entry: entryIndex, kind: passage.kind, text: passage.text });
            });
        });

        return list;
    }

    /* Short checksum so stored embeddings can be matched to the
       knowledge base and model they were built from. */
    function fingerprint(passages, model) {
        var hash = 2166136261;
        var input = [model.id, model.dtype, model.pooling].join("|") + "\n" +
            passages.map(function (p) { return p.text; }).join("\n");

        for (var i = 0; i < input.length; i++) {
            hash ^= input.charCodeAt(i);
            hash = Math.imul(hash, 16777619);
        }

        return (hash >>> 0).toString(16) + "-" + passages.length;
    }

    /* Plain lower-case words, unstemmed (used to recognise typos). */
    function words(text) {
        return normalize(text).split(" ").filter(Boolean);
    }

    LUCA.text = {
        normalize: normalize,
        words: words,
        tokenize: tokenize,
        stem: stem,
        editDistance: editDistance,
        plain: plain,
        passagesFor: passagesFor,
        allPassages: allPassages,
        fingerprint: fingerprint
    };

})();
