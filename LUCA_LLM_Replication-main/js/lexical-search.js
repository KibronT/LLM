/* ==========================================================
   lexical-search.js — keyword matching (BM25 plus question
   overlap). It needs no download, so it answers instantly and
   is the fallback when the language model cannot load.
   Returns one score between 0 and 1 for every entry.
   ========================================================== */

(function () {

    "use strict";

    var LUCA = window.LUCA = window.LUCA || {};
    var T = LUCA.text;

    var K1 = 1.4;
    var B = 0.6;

    var index = null;

    function build(kb) {
        var docs = kb.entries.map(function (entry) {
            var questionSets = [entry.q].concat(entry.alt || []).map(function (question) {
                return new Set(T.tokenize(question));
            });

            var tokens = T.tokenize(
                [entry.q].concat(entry.alt || []).join(" ") + " " + T.plain(entry.a)
            );

            var tf = new Map();
            tokens.forEach(function (token) {
                tf.set(token, (tf.get(token) || 0) + 1);
            });

            return { questionSets: questionSets, tf: tf, length: tokens.length };
        });

        var df = new Map();
        docs.forEach(function (doc) {
            doc.tf.forEach(function (count, token) {
                df.set(token, (df.get(token) || 0) + 1);
            });
        });

        var idf = new Map();
        var maxIdf = 0;
        df.forEach(function (count, token) {
            var value = Math.log(1 + (docs.length - count + 0.5) / (count + 0.5));
            idf.set(token, value);
            if (value > maxIdf) { maxIdf = value; }
        });

        var total = docs.reduce(function (sum, doc) { return sum + doc.length; }, 0);

        /* Every word as written in the materials, for typo correction. */
        var written = new Set();
        kb.entries.forEach(function (entry) {
            T.words([entry.q].concat(entry.alt || []).join(" ") + " " + T.plain(entry.a))
                .forEach(function (word) { if (word.length >= 4) { written.add(word); } });
        });

        index = {
            docs: docs,
            idf: idf,
            maxIdf: maxIdf,
            vocab: new Set(idf.keys()),
            written: written,
            writtenList: Array.from(written),
            averageLength: total / docs.length
        };
    }

    /* Map a misspelled word onto the nearest word the materials use. */
    function fixTypo(word) {
        if (word.length < 6 || /[\d_]/.test(word) || index.written.has(word) ||
            index.vocab.has(T.stem(word))) {
            return word;
        }

        var limit = word.length >= 8 ? 2 : 1;
        var best = null;
        var bestDistance = limit + 1;

        index.writtenList.forEach(function (candidate) {
            if (candidate.charAt(0) !== word.charAt(0)) { return; }
            var distance = T.editDistance(word, candidate, limit);
            if (distance < bestDistance) {
                bestDistance = distance;
                best = candidate;
            }
        });

        return best || word;
    }

    function queryTokens(question) {
        return Array.from(new Set(
            T.tokenize(question, { expand: true, vocab: index.vocab, correct: fixTypo })
        ));
    }

    function search(question) {
        var tokens = queryTokens(question);
        var scores = new Float32Array(index.docs.length);

        if (!tokens.length) {
            return { scores: scores, tokens: tokens, known: 0 };
        }

        var weights = tokens.map(function (token) {
            /* A word the materials never use is a strong sign of a miss. */
            return index.idf.has(token) ? index.idf.get(token) : 1.5 * index.maxIdf;
        });

        var queryWeight = weights.reduce(function (a, b) { return a + b; }, 0);
        var known = tokens.filter(function (token) { return index.vocab.has(token); }).length;

        var bm25 = new Float32Array(index.docs.length);
        var coverage = new Float32Array(index.docs.length);
        var overlap = new Float32Array(index.docs.length);
        var maxBm25 = 0;

        index.docs.forEach(function (doc, d) {
            var covered = 0;
            var rank = 0;

            tokens.forEach(function (token, t) {
                var tf = doc.tf.get(token);
                if (!tf) { return; }
                covered += weights[t];
                rank += weights[t] * (tf * (K1 + 1)) /
                    (tf + K1 * (1 - B + B * doc.length / index.averageLength));
            });

            coverage[d] = covered / queryWeight;
            bm25[d] = rank;
            if (rank > maxBm25) { maxBm25 = rank; }

            /* Best overlap with any one phrasing of the question (F-measure,
               weighted so rare words matter more than common ones). */
            var best = 0;

            doc.questionSets.forEach(function (set) {
                var matched = 0;
                var setWeight = 0;

                tokens.forEach(function (token, t) {
                    if (set.has(token)) { matched += weights[t]; }
                });

                if (!matched) { return; }

                set.forEach(function (token) {
                    setWeight += index.idf.get(token) || index.maxIdf;
                });

                var precision = matched / queryWeight;
                var recall = matched / setWeight;
                var f = 2 * precision * recall / (precision + recall);
                if (f > best) { best = f; }
            });

            overlap[d] = best;
        });

        for (var d = 0; d < scores.length; d++) {
            scores[d] = 0.5 * overlap[d] +
                0.3 * coverage[d] +
                0.2 * (maxBm25 ? bm25[d] / maxBm25 : 0) * coverage[d];
        }

        return { scores: scores, tokens: tokens, known: known };
    }

    /* The question with obvious typos replaced, for the language model. */
    function correctSpelling(question) {
        return String(question).replace(/[A-Za-z]{6,}/g, function (word) {
            var lower = word.toLowerCase();
            var fixed = fixTypo(lower);
            return fixed === lower ? word : fixed;
        });
    }

    LUCA.lexical = {
        correctSpelling: correctSpelling,
        build: build,
        search: search
    };

})();
