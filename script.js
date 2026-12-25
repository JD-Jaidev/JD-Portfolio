(function () {
  var $ = function (s, r) {
      return (r || document).querySelector(s);
    },
    $$ = function (s) {
      return [].slice.call(document.querySelectorAll(s));
    };
  // project cards
  $$(".proj").forEach(function (p) {
    p.addEventListener("click", function (e) {
      if (e.target.closest(".links a")) return;
      p.classList.toggle("open");
    });
  });
  // nav highlight + mascot lines
  var m = $("#m"),
    bub = $("#bubble"),
    hideT,
    sleepT,
    sleeping = false;
  var links = $$("nav .links a"),
    navLinks = $("nav .links"),
    ind = document.createElement("span"),
    indT,
    lastLink = null,
    navLockT = null,
    navLocked = false;
  if (navLinks) {
    ind.className = "nav-ind";
    ind.setAttribute("aria-hidden", "true");
    navLinks.insertBefore(ind, navLinks.firstChild);
  }
  function setActiveLink(a) {
    links.forEach(function (x) {
      x.classList.toggle("on", x === a);
    });
    moveInd(a);
  }
  function moveInd(a) {
    if (!navLinks) return;
    if (!a) {
      ind.classList.remove("on");
      lastLink = null;
      return;
    }
    if (lastLink && lastLink !== a) {
      ind.classList.add("move");
      clearTimeout(indT);
      indT = setTimeout(function () {
        ind.classList.remove("move");
      }, 380);
    }
    lastLink = a;
    ind.style.width = a.offsetWidth + "px";
    ind.style.transform = "translateX(" + a.offsetLeft + "px)";
    ind.classList.add("on");
  }
  links.forEach(function (a) {
    a.addEventListener("click", function () {
      navLocked = true;
      clearTimeout(navLockT);
      navLockT = setTimeout(function () {
        navLocked = false;
      }, 850);
      setActiveLink(a);
    });
  });
  function say(html, ms) {
    if (document.documentElement.classList.contains("intro-on")) return;
    bub.innerHTML = html;
    bub.classList.add("show");
    clearTimeout(hideT);
    hideT = setTimeout(function () {
      bub.classList.remove("show");
    }, ms || 4200);
  }
  function act(c) {
    m.classList.remove("wave", "wig", "hop");
    void m.offsetWidth;
    m.classList.add(c);
    setTimeout(function () {
      m.classList.remove(c);
    }, 1300);
  }
  var secs = $$("header[data-msg],section[data-msg],footer[data-msg]"),
    seen = {};
  var navTargets = links
    .map(function (a) {
      return { a: a, el: $(a.getAttribute("href")) };
    })
    .filter(function (x) {
      return x.el;
    });
  function syncNav() {
    if (navLocked) return;
    var active = null;
    navTargets.forEach(function (x) {
      if (x.el.getBoundingClientRect().top <= 160) active = x.a;
    });
    setActiveLink(active);
  }
  addEventListener("scroll", syncNav, { passive: true });
  var io = new IntersectionObserver(
    function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var id = e.target.id;
        if (!seen[id]) {
          seen[id] = 1;
          if (!sleeping) {
            say(e.target.dataset.msg);
            act("wave");
          }
        }
      });
    },
    { threshold: 0.45 },
  );
  secs.forEach(function (s) {
    io.observe(s);
  });
  // random idle antics
  setInterval(function () {
    if (sleeping || document.hidden) return;
    act(["wave", "wig", "hop"][Math.floor(Math.random() * 3)]);
  }, 6500);
  // sleep after inactivity
  function wake() {
    if (sleeping) {
      sleeping = false;
      m.classList.remove("sleep");
      say("Oh! I was not sleeping. I was reviewing code.", 2800);
      act("hop");
    }
    clearTimeout(sleepT);
    sleepT = setTimeout(function () {
      sleeping = true;
      m.classList.add("sleep");
      say("zzz…", 2500);
    }, 16000);
  }
  ["scroll", "pointerdown", "keydown", "touchstart"].forEach(function (ev) {
    addEventListener(ev, wake, { passive: true });
  });
  wake();
  // click for the agent menu
  var quips = [
    "Hop! Was that a good one?",
    "I compiled that in my head.",
    "No bugs here. Only surprise features.",
    "Hire my human. I work for snacks.",
  ];
  m.addEventListener("click", function () {
    act("hop");
    var q = quips[Math.floor(Math.random() * quips.length)];
    say(
      q +
        '<nav><button data-go="#builds">projects</button><button data-go="#journey">journey</button><button data-go="#reach">contact</button></nav>',
      7000,
    );
  });
  bub.addEventListener("click", function (e) {
    var g = e.target.getAttribute && e.target.getAttribute("data-go");
    if (g) {
      var t = $(g);
      if (t) t.scrollIntoView({ behavior: "smooth" });
      bub.classList.remove("show");
    }
  });
  // interactive journey: scroll fills the line, nodes unlock, cards expand on tap
  var lt = $("#lt"),
    evs = $$(".ev"),
    fill = $("#lt-fill"),
    ldot = $(".lt-dot");
  function prog() {
    var r = lt.getBoundingClientRect(),
      y = Math.max(0, Math.min(r.height - 28, innerHeight * 0.55 - r.top - 14)),
      cur = -1;
    fill.style.height = y + "px";
    ldot.style.top = y + 14 + "px";
    evs.forEach(function (e, i) {
      var n = e.querySelector(".node").getBoundingClientRect(),
        on = n.top + n.height / 2 - r.top - 14 <= y + 1;
      e.classList.toggle("on", on);
      e.querySelector("em").textContent = on ? "UNLOCKED" : "LOCKED";
      if (on) cur = i;
    });
    evs.forEach(function (e, i) {
      e.classList.toggle("cur", i === cur);
    });
  }
  addEventListener("scroll", prog, { passive: true });
  addEventListener("resize", prog);
  prog();
  // nav bar: expand when scrolled down
  var nb = $("body > nav");
  function navExp() {
    if (nb) nb.classList.toggle("exp", scrollY > 40);
  }
  addEventListener("scroll", navExp, { passive: true });
  addEventListener("resize", function () {
    moveInd($("nav .links a.on"));
  });
  if (nb) {
    nb.addEventListener("transitionend", function (e) {
      if (e.propertyName === "gap" || e.propertyName === "padding-left")
        moveInd($("nav .links a.on"));
    });
  }
  navExp();
  $$(".ev-c").forEach(function (c) {
    c.addEventListener("click", function () {
      var o = c.classList.toggle("x");
      c.querySelector(".hint").textContent = o
        ? "– tap to close"
        : "+ tap for details";
    });
  });
  // intro: mascot "hacks in" on a laptop, then the page slides up
  var I = $("#intro"),
    st = $("#status"),
    lg = $("#log"),
    tm = [],
    done = false;
  function L(t, c) {
    var d = document.createElement("div");
    d.innerHTML = '<span class="p">' + c + "</span> " + t;
    lg.appendChild(d);
  }
  function go(f, ms) {
    tm.push(setTimeout(f, ms));
  }
  function finish() {
    if (done) return;
    done = true;
    tm.forEach(clearTimeout);
    I.classList.add("gone");
    document.documentElement.classList.remove("intro-on");
    setTimeout(function () {
      I.remove();
    }, 1000);
    var mm = $("#mascot");
    mm.classList.add("enter");
    setTimeout(function () {
      mm.classList.remove("enter");
      say("Made it in. Wasn’t even hard.", 4500);
      act("wave");
    }, 900);
  }
  $("#skip").onclick = finish;
  addEventListener("keydown", function (e) {
    if (e.key === "Escape") finish();
  });
  if (
    matchMedia("(prefers-reduced-motion:reduce)").matches ||
    location.hash === "#talk"
  ) {
    finish();
  } else {
    L("ssh visitor @ portfolio", "$");
    go(function () {
      L("hi, can I come in?", "&gt;");
    }, 1100);
    go(function () {
      I.classList.add("denied");
      st.textContent = "ACCESS DENIED";
      st.className = "bad";
      L("permission denied. rude.", "&gt;");
    }, 2300);
    go(function () {
      I.classList.remove("denied");
      st.className = "";
      st.textContent = "RETRYING…";
      L("sudo let-me-in --please", "$");
    }, 3500);
    go(function () {
      I.classList.add("granted");
      st.textContent = "ACCESS GRANTED";
      st.className = "good";
      L("welcome in. mind the bugs.", "&gt;");
    }, 4700);
    go(finish, 6200);
  }
  // ============================================================
  // OPENROUTER CHATBOT CONFIG — loaded from .env
  // ============================================================
  var OPENROUTER_API_KEY = "";
  var OPENROUTER_MODEL = "deepseek/deepseek-chat";
  var envReady = fetch(".env")
    .then(function (r) {
      return r.ok ? r.text() : "";
    })
    .then(function (txt) {
      txt.split(/\r?\n/).forEach(function (line) {
        line = line.trim();
        if (!line || line[0] === "#") return;
        var eq = line.indexOf("=");
        if (eq === -1) return;
        var k = line.slice(0, eq).trim();
        var v = line.slice(eq + 1).trim().replace(/^(['"])(.*)\1$/, "$2");
        if (k === "OPENROUTER_API_KEY") OPENROUTER_API_KEY = v;
        else if (k === "OPENROUTER_MODEL" && v) OPENROUTER_MODEL = v;
      });
    })
    .catch(function () {});
  var BYTE_SYSTEM_PROMPT =
    "You are Byte, the friendly, witty pixel-robot assistant on Jaidev S's developer portfolio. " +
    "Keep replies concise (1-3 sentences), helpful, and conversational. " +
    "About Jaidev S: AI-ML developer based in Chennai, open to work (internships, freelance, full-time). " +
    "Stack: Python, HTML & CSS, C++, JavaScript, React, Tailwind, Framer Motion, Vite, Node.js, FastAPI, PostgreSQL, MongoDB, Git, Docker, Linux, Figma. " +
    "Projects: 1) Multi-Model RAG PDF Analyzer (Python, LangChain, FAISS), 2) FinShield – AI Security Platform (Python, FastAPI, RAG), 3) AI Resume Analyzer with ATS Score (Python, LangChain, RAG & LLMs). " +
    "Contact: jaidevsjd.10@gmail.com or the Postie contact wizard on the page.";

  var JOKES = [
    "Why do programmers prefer dark mode? Because light attracts bugs.",
    "Why did the AI break up with its neural network? Too many hidden layers.",
    "A SQL query walks into a bar, walks up to two tables and asks: 'Can I join you?'",
    "There are 10 types of people in the world: those who understand binary, and those who don't.",
    "Why do Python programmers wear glasses? Because they can't C#.",
    "How many programmers does it take to change a light bulb? None, that's a hardware problem.",
    "Why was the JavaScript developer sad? Because he didn't Node how to Express himself.",
    "I told my model a joke about overfitting. It only laughed at the training data.",
    "Debugging is like being the detective in a crime movie where you are also the murderer.",
    "My code doesn't have bugs. It just develops unexpected features.",
    "Why did the developer go broke? Because he used up all his cache.",
    "A machine learning algorithm walks into a bar. The bartender asks, 'What'll you have?' It says, 'What's everyone else having?'",
    "Why do Java developers hate nature? Too many trees, not enough garbage collection.",
    "Git commit -m 'fixed bug' — famous last words before creating three more.",
    "I asked my LLM to write clean code. It gave me a poem about soap.",
    "99 little bugs in the code, 99 little bugs. Take one down, patch it around... 127 little bugs in the code.",
  ];
  var lastJokeIdx = -1;

  // Byte: OpenRouter AI chatbot (falls back to local KB if no API key is set)
  var KB = [
    [
      /^\s*(hi|hello|hey|yo)\b/i,
      "Hello! Ask me about the projects, the stack or how to get in touch.",
    ],
    [
      /(joke|funny|laugh)/i,
      function () {
        var idx;
        do {
          idx = Math.floor(Math.random() * JOKES.length);
        } while (idx === lastJokeIdx && JOKES.length > 1);
        lastJokeIdx = idx;
        return JOKES[idx];
      },
    ],
    [
      /(hire|job|intern|open to|available|freelance|work with)/i,
      "Yes. Open to internships, freelance work and good ideas. Email is the fastest way.",
    ],
    [
      /(contact|email|reach|mail|linkedin|github)/i,
      "Email jaidevsjd.10@gmail.com, or use the Postie contact section at the bottom.",
    ],
    [
      /(project|demo|case|portfolio)/i,
      "Three projects sit in the cards above. Tap one and it flips over.",
    ],
    [
      /(stack|tech|language|tools|skill)/i,
      "Python, FastAPI, LangChain, React, PostgreSQL and more. The full list is in the stack section.",
    ],
    [
      /(journey|story|about|who|background)/i,
      "Scroll up to the journey and watch the timeline light up as you go.",
    ],
    [
      /(build|make|do you do|work on|what.*you)/i,
      "Jaidev builds AI-ML tools and fast, well-made web applications.",
    ],
  ];
  var msgs = $("#msgs"),
    bt = $("#bt"),
    qi = $("#q"),
    history = [],
    busy = false;
  function add(t, me) {
    var d = document.createElement("div");
    d.className = "msg" + (me ? " me" : "");
    d.textContent = t;
    msgs.appendChild(d);
    msgs.scrollTop = msgs.scrollHeight;
    return d;
  }
  function typeReply(d, a) {
    d.textContent = "";
    bt.className = "talk";
    var i = 0;
    (function n() {
      d.textContent = a.slice(0, ++i);
      msgs.scrollTop = msgs.scrollHeight;
      if (i < a.length) setTimeout(n, 16);
      else {
        bt.className = "";
        busy = false;
      }
    })();
  }
  function localReply(t) {
    var a =
      "I only know portfolio things right now. Add your OpenRouter API key in script.js for full AI chat!";
    KB.some(function (k) {
      if (k[0].test(t)) {
        a = typeof k[1] === "function" ? k[1]() : k[1];
        return true;
      }
    });
    return a;
  }
  function ask(t) {
    t = t.trim();
    if (!t || busy) return;
    busy = true;
    add(t, true);
    bt.className = "think";
    var d = add("…");
    envReady.then(function () {
      var hasKey =
        OPENROUTER_API_KEY &&
        OPENROUTER_API_KEY !== "PASTE_YOUR_OPENROUTER_API_KEY_HERE";
      if (!hasKey) {
        setTimeout(function () {
          typeReply(d, localReply(t));
        }, 650);
        return;
      }
      history.push({ role: "user", content: t });
      if (history.length > 10) history = history.slice(-10);
      fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + OPENROUTER_API_KEY,
          "Content-Type": "application/json",
          "HTTP-Referer": location.href,
          "X-Title": "Jaidev Portfolio - Byte",
        },
        body: JSON.stringify({
          model: OPENROUTER_MODEL,
          messages: [{ role: "system", content: BYTE_SYSTEM_PROMPT }].concat(
            history,
          ),
        }),
      })
        .then(function (r) {
          if (!r.ok) throw new Error("HTTP " + r.status);
          return r.json();
        })
        .then(function (data) {
          var reply =
            data &&
            data.choices &&
            data.choices[0] &&
            data.choices[0].message &&
            data.choices[0].message.content;
          if (!reply) throw new Error("Empty response");
          reply = reply.trim();
          history.push({ role: "assistant", content: reply });
          typeReply(d, reply);
        })
        .catch(function () {
          typeReply(
            d,
            "Hmm, couldn't reach OpenRouter right now. Check your API key or try again in a bit.",
          );
        });
    });
  }
  add(
    "Hi, I’m Byte, the assistant who lives at the bottom of this page. Ask me something.",
  );
  [
    "What do you build?",
    "Show me your projects",
    "Are you open to work?",
    "Tell me a joke",
  ].forEach(function (q) {
    var b = document.createElement("button");
    b.textContent = q;
    b.onclick = function () {
      ask(q);
    };
    $("#qs").appendChild(b);
  });
  $("#send").onclick = function () {
    ask(qi.value);
    qi.value = "";
  };
  qi.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      ask(qi.value);
      qi.value = "";
    }
  });
  // Contact page: Postie guides the visitor step by step
  var TP = $("#talk"),
    pt = $("#pt"),
    pb = $("#pbub"),
    wz = $("#wz"),
    D = {},
    step = 0,
    TO = "jaidevsjd.10@gmail.com",
    tT,
    rmo = matchMedia("(prefers-reduced-motion:reduce)").matches;
  [$("#pt"), $("#pt0")].forEach(function (n) {
    n.appendChild($("#ptpl").content.cloneNode(true));
  });
  function pm(c, ms) {
    pt.classList.remove("wave", "nod", "shake", "write", "hop");
    void pt.offsetWidth;
    if (c) {
      pt.classList.add(c);
      setTimeout(function () {
        pt.classList.remove(c);
      }, ms || 1500);
    }
  }
  function speak(t) {
    clearInterval(tT);
    if (rmo) {
      pb.textContent = t;
      return;
    }
    pb.textContent = "";
    pt.classList.add("talk");
    var i = 0;
    tT = setInterval(function () {
      pb.textContent = t.slice(0, ++i);
      if (i >= t.length) {
        clearInterval(tT);
        pt.classList.remove("talk");
      }
    }, 22);
  }
  var EM = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
    SUB = {
      Project: "Project inquiry",
      Internship: "Internship opportunity",
      "Freelance work": "Freelance work inquiry",
      "Just saying hi": "Hello!",
    };
  var ST = [
    {
      k: "name",
      s: function () {
        return "Hi! I’m Postie, and I deliver messages. First, what should I call you?";
      },
      l: "Your name",
      t: "text",
      ph: "Jaidev S",
      m: "wave",
    },
    {
      k: "email",
      s: function () {
        return (
          "Nice to meet you, " +
          D.name.split(" ")[0] +
          "! Where should the reply go?"
        );
      },
      l: "Your email",
      t: "email",
      ph: "you@company.com",
      m: "nod",
    },
    {
      k: "topic",
      s: function () {
        return "What’s this about?";
      },
      l: "Pick a topic",
      o: ["Project", "Internship", "Freelance work", "Just saying hi"],
      m: "nod",
    },
    {
      k: "subject",
      s: function () {
        return "I wrote you a subject line. Change it if you like.";
      },
      l: "Subject",
      t: "text",
      ph: "Subject",
      m: "nod",
    },
    {
      k: "msg",
      s: function () {
        return "Now the message. Take your time, I’m not going anywhere.";
      },
      l: "Your message",
      t: "area",
      ph: "Tell me what you have in mind…",
      m: "write",
    },
    {
      k: "when",
      s: function () {
        return "Last one: how soon do you need a reply?";
      },
      l: "Reply speed",
      o: ["No rush", "This week", "As soon as possible"],
      m: "nod",
    },
  ];
  function show(i) {
    step = i;
    var n = ST.length;
    if (i >= n) {
      review();
      return;
    }
    var s = ST[i],
      v = D[s.k] || (s.k === "subject" ? SUB[D.topic] || "" : "");
    var h =
      '<div class="dots">' +
      ST.map(function (_, j) {
        return '<i class="' + (j <= i ? "on" : "") + '"></i>';
      }).join("") +
      '</div><label for="fld">' +
      s.l +
      "</label>";
    if (s.o)
      h +=
        '<div class="opts">' +
        s.o
          .map(function (o) {
            return (
              '<button data-v="' +
              o +
              '" class="' +
              (v === o ? "sel" : "") +
              '">' +
              o +
              "</button>"
            );
          })
          .join("") +
        "</div>";
    else if (s.t === "area")
      h +=
        '<textarea id="fld" class="fld" rows="5" maxlength="1200" placeholder="' +
        s.ph +
        '"></textarea>';
    else
      h +=
        '<input id="fld" class="fld" type="' +
        s.t +
        '" placeholder="' +
        s.ph +
        '" autocomplete="' +
        (s.k === "name" ? "name" : s.k === "email" ? "email" : "off") +
        '">';
    h +=
      '<p id="perr" role="alert"></p><div class="nav2"><button class="btn" id="bk"' +
      (i ? "" : ' style="visibility:hidden"') +
      '>← Back</button><button class="btn pri" id="nx">' +
      (i === n - 1 ? "Review →" : "Next →") +
      "</button></div>";
    wz.innerHTML = h;
    var f = $("#fld");
    if (f) {
      f.value = v;
      setTimeout(function () {
        f.focus();
      }, 60);
    }
    $("#nx").onclick = next;
    $("#bk").onclick = function () {
      show(step - 1);
    };
    $$("#wz .opts button").forEach(function (b) {
      b.onclick = function () {
        D[s.k] = b.dataset.v;
        if (s.k === "topic") D.subject = SUB[b.dataset.v];
        $$("#wz .opts button").forEach(function (x) {
          x.classList.toggle("sel", x === b);
        });
        setTimeout(next, 220);
      };
    });
    speak(s.s());
    pm(s.m);
    pt.classList.toggle("open", s.k === "email");
  }
  function next() {
    var s = ST[step],
      f = $("#fld"),
      v = f ? f.value.trim() : D[s.k],
      e = "";
    if (s.k === "name" && v.length < 2)
      e = "I need at least a name to write on the envelope.";
    else if (s.k === "email" && !EM.test(v))
      e = "Hmm, that email looks off. Mind checking it?";
    else if (s.k === "subject" && v.length < 3)
      e = "A short subject helps them find your message.";
    else if (s.k === "msg" && v.length < 10)
      e = "A few more words, please. At least 10 characters.";
    else if (s.o && !v) e = "Pick one of the options above.";
    if (e) {
      $("#perr").textContent = e;
      pm("shake", 500);
      return;
    }
    D[s.k] = v;
    show(step + 1);
  }
  function review() {
    wz.innerHTML =
      '<div class="dots">' +
      ST.map(function () {
        return '<i class="on"></i>';
      }).join("") +
      '</div><div class="rv" id="rv"></div><div class="nav2"><button class="btn" id="ed">← Edit</button><a class="btn pri" id="snd" href="#">Send in my email app ✉</a></div><p id="perr" style="color:var(--mute)">This opens your email app with everything filled in. Nothing is sent until you press send there.</p><button class="btn" id="cp" style="padding:8px 16px">Copy message instead</button>';
    var r = $("#rv");
    [
      ["Name", D.name],
      ["Email", D.email],
      ["Subject", D.subject],
      ["Message", D.msg],
      ["Reply speed", D.when],
    ].forEach(function (x) {
      var d = document.createElement("div"),
        b = document.createElement("b"),
        p = document.createElement("p");
      b.textContent = x[0];
      p.textContent = x[1];
      d.appendChild(b);
      d.appendChild(p);
      r.appendChild(d);
    });
    var body =
      D.msg + "\n\n— " + D.name + " (" + D.email + ")\nReply speed: " + D.when;
    $("#snd").href =
      "mailto:" +
      TO +
      "?subject=" +
      encodeURIComponent(D.subject) +
      "&body=" +
      encodeURIComponent(body);
    $("#snd").onclick = function () {
      pt.classList.remove("open");
      pt.classList.add("seal");
      var pl = $("#plane");
      setTimeout(function () {
        pm("hop", 1300);
        speak(
          "Sealed and on its way! If your email app didn’t open, use the copy button.",
        );
        pl.classList.remove("fly");
        void pl.offsetWidth;
        pl.classList.add("fly");
      }, 400);
    };
    $("#ed").onclick = function () {
      pt.classList.remove("seal");
      show(0);
    };
    $("#cp").onclick = function () {
      var b = this,
        t = "To: " + TO + "\nSubject: " + D.subject + "\n\n" + body;
      try {
        navigator.clipboard.writeText(t).then(
          function () {
            b.textContent = "Copied!";
          },
          function () {
            b.textContent = "Copy failed";
          },
        );
      } catch (e) {
        b.textContent = "Copy failed";
      }
    };
    pt.classList.remove("open");
    speak("Almost done! Check everything, then I’ll seal the envelope.");
    pm("nod");
  }
  wz.addEventListener("keydown", function (e) {
    if (step >= ST.length) return;
    if (
      e.key === "Enter" &&
      (e.target.tagName === "INPUT" ||
        (e.ctrlKey && e.target.tagName === "TEXTAREA"))
    ) {
      e.preventDefault();
      next();
    }
  });
  function route() {
    var on = location.hash === "#talk";
    TP.classList.toggle("open", on);
    document.documentElement.classList.toggle("talk-on", on);
    if (on && !TP.dataset.go) {
      TP.dataset.go = 1;
      D = {};
      pt.classList.remove("seal");
      show(0);
    } else if (!on) {
      TP.dataset.go = "";
      clearInterval(tT);
    }
  }
  addEventListener("hashchange", route);
  route();
  addEventListener("keydown", function (e) {
    if (e.key === "Escape" && TP.classList.contains("open"))
      location.hash = "#reach";
  });
  // Mochi: click for a hop and a little message
  var tp = $(".topper"),
    mb = $("#mbub"),
    mt,
    mq = [
      "mew!",
      "I’m watching ✿",
      "nice portfolio",
      "pspsps?",
      "you look great today",
      "purr…",
    ];
  tp.addEventListener("click", function () {
    tp.classList.remove("hop");
    void tp.offsetWidth;
    tp.classList.add("hop");
    mb.textContent = mq[(Math.random() * mq.length) | 0];
    mb.classList.add("show");
    clearTimeout(mt);
    mt = setTimeout(function () {
      mb.classList.remove("show");
      tp.classList.remove("hop");
    }, 2200);
  });
  // Winter snow & small shaking Christmas trees along the footer purple line
  var wl = $("#winter-line");
  if (wl) {
    var bank = document.createElement("div");
    bank.className = "winter-snowbank";
    wl.appendChild(bank);

    var treeSvg =
      '<svg viewBox="0 0 11 14" shape-rendering="crispEdges">' +
      '<rect x="5" y="0" width="1" height="1" fill="#F4C26B"/>' +
      '<rect x="4" y="1" width="3" height="1" fill="#2d6a4f"/>' +
      '<rect x="5" y="1" width="1" height="1" fill="#f4eeff"/>' +
      '<rect x="3" y="2" width="5" height="2" fill="#40916c"/>' +
      '<rect x="3" y="2" width="2" height="1" fill="#f4eeff"/>' +
      '<rect x="6" y="3" width="1" height="1" fill="#FF8FB1"/>' +
      '<rect x="2" y="4" width="7" height="2" fill="#2d6a4f"/>' +
      '<rect x="7" y="4" width="2" height="1" fill="#f4eeff"/>' +
      '<rect x="3" y="5" width="1" height="1" fill="#F4C26B"/>' +
      '<rect x="1" y="6" width="9" height="3" fill="#40916c"/>' +
      '<rect x="1" y="6" width="2" height="1" fill="#f4eeff"/>' +
      '<rect x="7" y="7" width="1" height="1" fill="#B8A1FF"/>' +
      '<rect x="0" y="9" width="11" height="2" fill="#2d6a4f"/>' +
      '<rect x="0" y="9" width="3" height="1" fill="#f4eeff"/>' +
      '<rect x="8" y="9" width="3" height="1" fill="#f4eeff"/>' +
      '<rect x="4" y="10" width="1" height="1" fill="#FF8FB1"/>' +
      '<rect x="5" y="11" width="1" height="3" fill="#6b4423"/>' +
      "</svg>";

    [
      { x: 4, w: 18, d: 3.2, l: -0.4 },
      { x: 10, w: 14, d: 2.8, l: -1.7 },
      { x: 19, w: 20, d: 3.8, l: -0.9 },
      { x: 30, w: 15, d: 3.1, l: -2.1 },
      { x: 41, w: 19, d: 3.5, l: -0.3 },
      { x: 52, w: 16, d: 2.9, l: -1.4 },
      { x: 63, w: 21, d: 3.7, l: -2.5 },
      { x: 73, w: 15, d: 3.3, l: -0.8 },
      { x: 82, w: 18, d: 3.0, l: -1.9 },
      { x: 89, w: 14, d: 3.6, l: -0.6 },
      { x: 95, w: 19, d: 3.4, l: -1.2 },
    ].forEach(function (t) {
      var el = document.createElement("div");
      el.className = "winter-tree";
      el.style.left = t.x + "%";
      el.style.width = t.w + "px";
      el.style.setProperty("--dur", t.d + "s");
      el.style.setProperty("--del", t.l + "s");
      el.innerHTML = treeSvg;
      wl.appendChild(el);
    });

    for (var i = 0; i < 24; i++) {
      var fl = document.createElement("div");
      var sz = i % 3 === 0 ? 3 : 2;
      fl.className = "winter-flake";
      fl.style.left = ((i * 4.2 + (i % 5) * 1.3) % 99) + "%";
      fl.style.width = sz + "px";
      fl.style.height = sz + "px";
      fl.style.setProperty("--dur", (3.2 + (i % 5) * 0.65) + "s");
      fl.style.setProperty("--del", (-(i * 0.45)) + "s");
      fl.style.setProperty("--dx", (i % 2 === 0 ? 8 : -8) + "px");
      wl.appendChild(fl);
    }
  }
})();