/* ==========================================================
   render.js — turns answers into page elements.

   Everything is built with createElement / textContent, never
   innerHTML, so text from the knowledge base or the visitor
   can never be run as HTML.
   ========================================================== */

(function () {

    "use strict";

    var LUCA = window.LUCA = window.LUCA || {};
    var SVG = "http://www.w3.org/2000/svg";

    var ICONS = {
        copy: ["M9 9h10v11H9z", "M5 15V4h10"],
        check: ["M5 12.5l4.5 4.5L19 7.5"],
        arrow: ["M5 12h14", "M13 6l6 6-6 6"],
        link: ["M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1", "M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"],
        mail: ["M4 6h16v12H4z", "M4 7l8 6 8-6"]
    };

    function el(tag, className, text) {
        var node = document.createElement(tag);
        if (className) { node.className = className; }
        if (typeof text === "string") { node.textContent = text; }
        return node;
    }

    function icon(name) {
        var svg = document.createElementNS(SVG, "svg");
        svg.setAttribute("viewBox", "0 0 24 24");
        svg.setAttribute("aria-hidden", "true");

        ICONS[name].forEach(function (d) {
            var path = document.createElementNS(SVG, "path");
            path.setAttribute("d", d);
            svg.appendChild(path);
        });

        return svg;
    }

    /* Only web links and email links are ever made clickable. */
    function safeUrl(value) {
        try {
            var url = new URL(value);
            return url.protocol === "https:" || url.protocol === "mailto:" ? url.href : null;
        } catch (error) {
            return null;
        }
    }

    function link(text, href, className) {
        var url = safeUrl(href);
        if (!url) { return document.createTextNode(text); }

        var a = el("a", className, text);
        a.href = url;

        if (url.lastIndexOf("https:", 0) === 0) {
            a.target = "_blank";
            a.rel = "noopener noreferrer";
        }

        return a;
    }

    /* Inline formatting: **bold**, `code`, [text](url). */
    function inline(parent, text) {
        var pattern = /\*\*([^*]+)\*\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)/g;
        var last = 0;
        var match;

        while ((match = pattern.exec(text))) {
            if (match.index > last) {
                parent.appendChild(document.createTextNode(text.slice(last, match.index)));
            }

            if (match[1]) {
                var strong = el("strong");
                inline(strong, match[1]);
                parent.appendChild(strong);
            } else if (match[2]) {
                parent.appendChild(el("code", "", match[2]));
            } else {
                parent.appendChild(link(match[3], match[4]));
            }

            last = pattern.lastIndex;
        }

        if (last < text.length) {
            parent.appendChild(document.createTextNode(text.slice(last)));
        }
    }

    /* Block formatting: blank line = paragraph, "- " = bullet. */
    function prose(markup) {
        var container = el("div", "prose");
        var list = null;

        markup.split("\n").forEach(function (line) {
            var text = line.trim();

            if (!text) {
                list = null;
                return;
            }

            if (text.lastIndexOf("- ", 0) === 0) {
                if (!list) {
                    list = el("ul");
                    container.appendChild(list);
                }
                var item = el("li");
                inline(item, text.slice(2));
                list.appendChild(item);
                return;
            }

            list = null;
            var paragraph = el("p");
            inline(paragraph, text);
            container.appendChild(paragraph);
        });

        return container;
    }

    /* Fade the pieces of an answer in one after another. */
    function stagger(container) {
        var pieces = [];

        Array.prototype.forEach.call(container.children, function (child) {
            if (child.classList.contains("prose")) {
                Array.prototype.forEach.call(child.children, function (block) {
                    if (block.tagName === "UL") {
                        Array.prototype.push.apply(pieces, block.children);
                    } else {
                        pieces.push(block);
                    }
                });
            } else {
                pieces.push(child);
            }
        });

        pieces.forEach(function (piece, index) {
            piece.classList.add("reveal");
            piece.style.animationDelay = Math.min(index * 55, 700) + "ms";
        });
    }

    function userTurn(text) {
        var turn = el("article", "turn turn-user");
        var heading = el("h3", "visually-hidden", "You asked");
        turn.append(heading, el("div", "bubble", text));
        return turn;
    }

    function thinking(label) {
        var node = el("div", "thinking");
        node.setAttribute("role", "status");

        var dots = el("span", "thinking-dots");
        dots.append(el("i"), el("i"), el("i"));
        dots.setAttribute("aria-hidden", "true");

        node.append(dots, el("span", "", label));
        return node;
    }

    /* handlers: { onPick(id, question) } */
    function assistantTurn(response, handlers, options) {
        var turn = el("article", "turn turn-assistant");

        turn.appendChild(el("h3", "visually-hidden", "LUCA Assistant answered"));

        if (response.lead) {
            turn.appendChild(el("p", "answer-lead", response.lead));
        }

        if (response.heading) {
            turn.appendChild(el("p", "answer-heading", response.heading));
        }

        turn.appendChild(prose(response.body));

        if (response.sources && response.sources.length) {
            var sources = el("div", "sources");
            sources.appendChild(el("span", "sources-label", response.sources.length > 1 ? "Sources" : "Source"));

            response.sources.forEach(function (source) {
                var chip = link(source.label, source.url, "source-chip");
                if (chip.prepend) { chip.prepend(icon("link")); }
                sources.appendChild(chip);
            });

            turn.appendChild(sources);
        }

        if (response.kind === "answer" || response.kind === "closest") {
            var actions = el("div", "turn-actions");
            var copy = el("button", "turn-action");
            var copyLabel = el("span", "", "Copy");

            copy.type = "button";
            copy.append(icon("copy"), copyLabel);

            copy.addEventListener("click", function () {
                var text = (response.heading ? response.heading + "\n\n" : "") +
                    LUCA.text.plain(response.body.replace(/\n+/g, "\n")) +
                    "\n\nSource: " + response.sources.map(function (s) {
                        return s.label + " (" + s.url + ")";
                    }).join("; ");

                var done = function (label) {
                    copyLabel.textContent = label;
                    setTimeout(function () { copyLabel.textContent = "Copy"; }, 1600);
                };

                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(text).then(
                        function () { done("Copied"); },
                        function () { done("Select the text to copy"); }
                    );
                } else {
                    done("Select the text to copy");
                }
            });

            actions.appendChild(copy);
            turn.appendChild(actions);
        }

        if (response.related && response.related.length) {
            var followups = el("div", "followups");

            followups.appendChild(el("span", "followups-label",
                response.kind === "none" ? "Nearest topics" : "Related"));

            response.related.forEach(function (item) {
                var button = el("button", "followup");
                button.type = "button";
                button.append(el("span", "", item.question), icon("arrow"));
                button.addEventListener("click", function () {
                    handlers.onPick(item.id, item.question);
                });
                followups.appendChild(button);
            });

            turn.appendChild(followups);
        }

        if (!options || options.animate !== false) {
            stagger(turn);
        }

        return turn;
    }

    LUCA.render = {
        el: el,
        icon: icon,
        link: link,
        safeUrl: safeUrl,
        prose: prose,
        userTurn: userTurn,
        assistantTurn: assistantTurn,
        thinking: thinking
    };

})();
