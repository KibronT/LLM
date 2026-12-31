/* ==========================================================
   answer-engine.js — decides what to say.

   1. Small talk ("hi", "thanks", "what can you do") is handled
      directly.
   2. Otherwise every knowledge-base entry gets a score that
      blends meaning (semantic-search.js) with keywords
      (lexical-search.js).
   3. A confident match returns the official answer. A weak
      match is offered as "closest topic". No match returns an
      honest "not covered" with a few nearby topics.

   The assistant never writes program facts of its own: the
   body of every answer is the quoted source text.
   ========================================================== */

(function () {

    "use strict";

    var LUCA = window.LUCA = window.LUCA || {};

    var ready = false;

    function init() {
        LUCA.lexical.build(LUCA.KB);
        ready = true;
    }

    /* ---------- Small talk ---------- */

    var SMALL_TALK = [
        {
            test: /^(hi|hello|hey|howdy|greetings|good (morning|afternoon|evening))\b[\s\w!.,]{0,20}$/i,
            reply: "Hello. Ask me anything about the 2030 Local Update of Census Addresses, for example who can take part, when things are due, or how to set up an address list."
        },
        {
            test: /^(thanks|thank you|thx|ty|great|perfect|awesome|got it|ok(ay)?|cool)\b[\s\w!.,]{0,25}$/i,
            reply: "You’re welcome. Ask another question any time."
        },
        {
            test: /^(bye|goodbye|see you|that'?s all)\b/i,
            reply: "Goodbye. Your chat is cleared when you close this tab."
        },
        {
            test: /(who|what) are you|what can you (do|help)|what do you (do|know)|how (do|does) (you|this) work|^help\b|are you (an? )?(ai|bot|robot|chatgpt|human|real)/i,
            reply: "I’m a prototype assistant for the 2030 LUCA operation. I look up your question in the Census Bureau’s published LUCA materials (the FAQ, the program web page, the glossary and the user guides) and show you the matching passage with its source.\n\nI don’t write answers of my own, so if something isn’t in those materials I’ll say so."
        },
        {
            test: /(what|which).{0,40}(avoid|not|shouldn'?t).{0,20}(shar|enter|typ|put)|is (this|it) (safe|private|secure)|do you (save|store|keep|record)/i,
            reply: "Do not enter confidential Census address records, personally identifiable information, passwords, credentials or restricted program documents into this prototype.\n\nYour questions are processed inside this browser tab and are not saved; the chat is gone when you close the tab."
        }
    ];

    function smallTalk(question) {
        var text = question.trim();

        for (var i = 0; i < SMALL_TALK.length; i++) {
            if (SMALL_TALK[i].test.test(text)) { return SMALL_TALK[i].reply; }
        }

        return null;
    }

    /* ---------- Scoring ---------- */

    async function scoreAll(question) {
        var lexical = LUCA.lexical.search(question);
        var semantic = await LUCA.semantic.search(question);
        var count = LUCA.KB.entries.length;
        var scores = new Float32Array(count);

        for (var i = 0; i < count; i++) {
            if (semantic) {
                /* A match on the question wording counts fully; a match that
                   is only inside the answer text counts a little less. */
                var meaning = Math.max(semantic.question[i], 0.9 * semantic.answer[i]);
                scores[i] = Math.max(0.72 * meaning + 0.28 * lexical.scores[i], 0.85 * lexical.scores[i]);
            } else {
                scores[i] = lexical.scores[i];
            }
        }

        var order = Array.from(scores.keys()).sort(function (a, b) {
            return scores[b] - scores[a];
        });

        return {
            scores: scores,
            order: order,
            top: scores[order[0]],
            semantic: Boolean(semantic),
            tokens: lexical.tokens
        };
    }

    /* "What about group quarters?" only makes sense next to the
       previous question, so try the two together as well. */
    function looksLikeFollowUp(question, tokens) {
        return tokens.length <= 3 ||
            /^(and|what about|how about|why|how so|when|where|who)\b/i.test(question.trim()) ||
            /\b(it|that|this|those|them|they|there)\b/i.test(question);
    }

    function sourcesFor(entry) {
        return (entry.src || []).map(function (item) {
            var source = LUCA.KB.sources[item.s];
            return {
                label: source.title + (item.ref ? " · " + item.ref : ""),
                url: source.url
            };
        });
    }

    function related(result, chosen, limit) {
        var entries = LUCA.KB.entries;
        var picked = [];
        var seenAnswers = new Set([entries[chosen].a]);
        var floor = Math.max(0.3, result.top * 0.62);

        result.order.forEach(function (index) {
            if (picked.length >= limit || index === chosen) { return; }
            if (result.scores[index] < floor) { return; }
            if (seenAnswers.has(entries[index].a)) { return; }
            seenAnswers.add(entries[index].a);
            picked.push(index);
        });

        /* Top up from the same section so there is always somewhere to go. */
        entries.forEach(function (entry, index) {
            if (picked.length >= Math.min(limit, 2)) { return; }
            if (index === chosen || picked.indexOf(index) !== -1) { return; }
            if (entry.section === entries[chosen].section && entry.section !== "terms") {
                picked.push(index);
            }
        });

        return picked.map(function (index) {
            return { id: entries[index].id, question: entries[index].q };
        });
    }

    function sameQuestion(a, b) {
        return LUCA.text.normalize(a) === LUCA.text.normalize(b);
    }

    /* ---------- Public: answer one question ---------- */

    async function answer(question, context) {
        if (!ready) { init(); }

        var chat = smallTalk(question);

        if (chat) {
            return { kind: "chat", body: chat, sources: [], related: [] };
        }

        var limits = LUCA.CONFIG.thresholds;
        var result = await scoreAll(question);
        var answerAt = result.semantic ? limits.answer : limits.keywordAnswer;
        var closestAt = result.semantic ? limits.closest : limits.keywordClosest;

        if (result.top < answerAt && context && context.lastQuestion &&
            looksLikeFollowUp(question, result.tokens)) {

            var joined = await scoreAll(context.lastQuestion + " " + question);

            /* The joined question must not simply return the previous answer. */
            if (joined.top > result.top &&
                LUCA.KB.entries[joined.order[0]].id !== context.lastEntryId) {
                result = joined;
            }
        }

        var entries = LUCA.KB.entries;
        var best = result.order[0];
        var entry = entries[best];

        if (result.top >= closestAt) {
            var confident = result.top >= answerAt;

            return {
                kind: confident ? "answer" : "closest",
                entryId: entry.id,
                score: result.top,
                lead: confident ? "" : "I’m not sure this is exactly what you’re asking, but it is the closest topic in the LUCA materials.",
                heading: sameQuestion(question, entry.q) ? "" : entry.q,
                body: entry.a,
                sources: sourcesFor(entry),
                related: related(result, best, 3)
            };
        }

        /* Nothing fits. Offer nearby topics only if they are at least loosely related. */
        var nearby = result.order.slice(0, 3).filter(function (index) {
            return result.scores[index] >= closestAt * 0.72;
        });

        return {
            kind: "none",
            score: result.top,
            body: "I couldn’t find that in the LUCA materials I have, so I won’t guess." +
                (nearby.length ? " These are the nearest topics I do have." : "") +
                "\n\nFor anything not covered here, email [2030.LUCA@census.gov](mailto:2030.LUCA@census.gov) or check the [2030 LUCA web page](" + LUCA.KB.sources.main.url + ").",
            sources: [],
            related: nearby.map(function (index) {
                return { id: entries[index].id, question: entries[index].q };
            })
        };
    }

    function entryById(id) {
        return LUCA.KB.entries.find(function (entry) { return entry.id === id; }) || null;
    }

    /* An answer picked from the topic browser or a follow-up button:
       no matching needed, the entry is already known. */
    function answerFor(id) {
        if (!ready) { init(); }

        var entry = entryById(id);
        var index = LUCA.KB.entries.indexOf(entry);
        var siblings = [];

        LUCA.KB.entries.forEach(function (other, otherIndex) {
            if (siblings.length < 3 && otherIndex !== index &&
                other.section === entry.section && other.a !== entry.a) {
                siblings.push({ id: other.id, question: other.q });
            }
        });

        return {
            kind: "answer",
            entryId: entry.id,
            score: 1,
            lead: "",
            heading: "",
            body: entry.a,
            sources: sourcesFor(entry),
            related: siblings
        };
    }

    LUCA.engine = {
        init: init,
        answer: answer,
        answerFor: answerFor,
        entryById: entryById,

        /* Used by tools/evaluate.html */
        scoreAll: scoreAll
    };

})();
