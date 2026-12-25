export function mountPortfolio(root) {
  const read = (k) => {
      try {
        return localStorage.getItem("vv27." + k) || "";
      } catch {
        return "";
      }
    },
    save = (k, v) => {
      try {
        localStorage.setItem("vv27." + k, v);
      } catch {}
    },
    count = (k) => save(k, Number(read(k)) + 1);
  const controller = new AbortController();
  const signal = controller.signal;
  const { modal, detail, theme, menu, filters, cards, jd, result, ans } =
    Object.fromEntries(
      Array.from(root.querySelectorAll("[id]"), (node) => [node.id, node]),
    );
  function bridge(name, detail) {
    window.dispatchEvent(new CustomEvent(name, { detail }));
  }
  function download(i) {
    modal.close();
    bridge("open-resume-download", i);
  }
  (() => {
    const canvas = root.querySelector("#orb"),
      ctx = canvas.getContext("2d"),
      btn = root.querySelector("#pauseArt"),
      { sin, cos, PI } = Math;
    if (!ctx) {
      btn.hidden = true;
      return;
    }
    const cross = (a, b) => [
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0],
      ],
      unit = (a) => a.map((x) => x / Math.hypot(...a));
    const path = (t) => [
      (152 + 65 * cos(3 * t)) * cos(2 * t),
      (152 + 65 * cos(3 * t)) * sin(2 * t),
      101 * sin(3 * t),
    ];
    let mesh = [],
      N = 460,
      M = 72;
    for (let j = 0; j < N; j++) {
      let t = (j * 2 * PI) / N,
        p = path(t),
        q = path(t + 0.001),
        d = unit(q.map((x, k) => x - p[k])),
        a = unit(cross(d, [0, 0, 1])),
        b = cross(a, d);
      for (let k = 0; k < M; k++) {
        let u = (k * 2 * PI) / M + 0.7 * sin(3 * t),
          normal = a.map((x, l) => x * cos(u) + b[l] * sin(u));
        mesh.push([...p.map((x, l) => x + normal[l] * 55), ...normal]);
      }
    }
    const time = 0,
      tilt = 0;
    function render() {
      const angle = -0.39 + 0.11 * sin(time),
        co = cos(angle),
        si = sin(angle),
        pitch = 0.28 + 0.15 * cos(time) + tilt,
        cp = cos(pitch),
        sp = sin(pitch);
      let pts = mesh.map(([x, y, z, a, b, c]) => [
        x * co - y * si,
        (x * si + y * co) * cp - z * sp,
        (x * si + y * co) * sp + z * cp,
        a * co - b * si,
        (a * si + b * co) * cp - c * sp,
        (a * si + b * co) * sp + c * cp,
      ]);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, 1150, 1080);
      ctx.setTransform(1.89, 0, 0, 1.89, 590, 535);
      let faces = [];
      for (let i = 0; i < pts.length; i++) {
        let p = pts[i];
        if (p[5] < -0.14) continue;
        let j = i % M === M - 1 ? i - M + 1 : i + 1;
        faces.push([
          p,
          pts[j],
          pts[(j + M) % pts.length],
          pts[(i + M) % pts.length],
        ]);
      }
      faces.sort((a, b) => a[0][2] - b[0][2]);
      for (let f of faces) {
        let [p, q, r, s] = f,
          [x, y, z, a, b, c] = p,
          lit = Math.max(0, -0.4 * a - 0.7 * b + 0.5 * c),
          rim = (1 - Math.max(0, c)) ** 3,
          h = 248 + x * 0.21 - y * 0.05,
          l = 24 + lit * 39 + rim * 27 + z * 0.064;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(q[0], q[1]);
        ctx.lineTo(r[0], r[1]);
        ctx.lineTo(s[0], s[1]);
        ctx.closePath();
        ctx.fillStyle = "hsl(" + Math.round(h) + " 86% " + Math.round(l) + "%)";
        ctx.fill();
        ctx.strokeStyle = "rgba(12,5,52,.48)";
        ctx.lineWidth = 0.62;
        ctx.stroke();
        ctx.fillStyle = "rgba(225,242,255," + (0.32 + lit * 0.58) + ")";
        ctx.fillRect(x - 0.62, y - 0.62, 1.24, 1.24);
      }
    }
    let paused =
      matchMedia("(prefers-reduced-motion:reduce)").matches || !!read("motion");
    function status() {
      btn.textContent = paused ? "▷" : "Ⅱ";
      btn.setAttribute(
        "aria-label",
        paused ? "Play animation" : "Pause animation",
      );
      canvas.style.animationPlayState = paused ? "paused" : "running";
    }
    btn.onclick = () => {
      paused = !paused;
      save("motion", paused ? "1" : "");
      status();
    };
    root.syncMotion = () => {
      paused = !!read("motion");
      status();
    };
    render();
    status();
    canvas.onpointermove = (e) => {
      if (!paused) {
        let rect = canvas.getBoundingClientRect();
        canvas.style.setProperty(
          "--turn",
          ((e.clientX - rect.left) / rect.width - 0.5) * 20 + "deg",
        );
      }
    };
    canvas.onpointerleave = () => canvas.style.setProperty("--turn", "0deg");
  })();

  function resume() {
    previewCV(0);
  }
  const skills =
    "PHP,CodeIgniter,MySQL,REST,React,Next.js,TypeScript,JavaScript,Python,Ollama,vLLM,AWS,ERP,HTML,CSS,Bootstrap,Git".split(
      ",",
    );
  let nav = root.querySelector("nav");
  menu.onclick = () => nav.classList.toggle("open");
  nav.onclick = () => nav.classList.remove("open");
  const updateNav = () => {
    let links = [...nav.querySelectorAll("a")],
      a = links
        .filter(
          (l) => root.querySelector(l.hash).getBoundingClientRect().top < 160,
        )
        .pop();
    links.forEach((l) => l.classList.toggle("active", l === a));
  };
  updateNav();
  window.addEventListener("scroll", updateNav, { signal, passive: true });

  const projects = [
    [
      "Campus ERP",
      "Enterprise",
      "erp",
      "University teams can review admissions, attendance and fees across departments.",
      "Campus administrators need to see which processes are falling behind without opening each module separately. The redesigned dashboard puts academic trends alongside fee collection and operational queues.",
      "Compare enrolment and attendance trends|Check fee collection and outstanding work|Follow up with the relevant department",
      "Dashboard redesign",
    ],
    [
      "FAMIVORA",
      "Finance",
      "emi family login",
      "Families can plan monthly spending and track outstanding loan instalments.",
      "A household can see how much of its income is already committed before making another purchase. The EMI screens separate the payment schedule, upcoming reminders and history so family members can check what remains.",
      "Review the household balance and spending categories|Set the loan amount and monthly instalment|Check the next payment and review past instalments",
      "Original designs",
    ],
    [
      "TravelHub AI",
      "Websites",
      "travel",
      "Travellers can compare bus journeys, coach rentals and tour packages.",
      "The booking flow separates individual tickets from group travel. A traveller enters a route, travel dates and passenger count. A group organiser can instead explore a private coach or request a custom itinerary.",
      "Choose a ticket, rental or package|Enter departure, destination and dates|Search buses or plan a group booking",
      "Adapted screen",
    ],
    [
      "Admission AI",
      "AI",
      "admit",
      "Applicants can ask about courses, fees and eligibility in a guided chat.",
      "The assistant helps a prospective student move from a broad interest to a programme shortlist. It collects academic context and retrieves information from the admissions portal. A recommendation does not guarantee admission.",
      "Enter the highest qualification and subject interests|Review relevant programmes and fee details|Continue with contact verification and application steps",
      "Anonymized redesign",
    ],
    [
      "Online examinations",
      "Enterprise",
      "exam",
      "Candidates can take timed assessments and revisit flagged questions.",
      "An exam candidate needs to know which questions remain before submitting. The redesigned screen keeps the timer, answer choices and question navigator together. The underlying platform supports 1,000+ concurrent candidates.",
      "Read a question and select an answer|Flag uncertain answers and monitor time|Review unanswered items before submitting",
      "Screen redesign",
    ],
    [
      "CareerPilot",
      "AI",
      "career",
      "Job seekers can track applications, interview progress and skill gaps.",
      "A job search often spans many portals. CareerPilot brings applications, offers and rejections into one view so candidates can compare weekly activity with responses and decide what to improve.",
      "Track each application through interview and offer stages|Review résumé score trends and missing skills|Use weekly goals to plan the next applications",
      "Project screen",
    ],
    [
      "HRMS & payroll",
      "Enterprise",
      "hrms",
      "HR teams can connect attendance and leave records to payroll preparation.",
      "Biometric attendance across four branches feeds the payroll workflow for more than 200 staff. The dashboard groups headcount, attendance and leave information so HR can investigate exceptions before processing salaries.",
      "Review attendance and leave requests|Check differences between branches|Follow payroll progress through the cycle",
      "Dashboard redesign",
    ],
    [
      "Nova Support",
      "AI",
      "nova",
      "Campus staff can ask for help finding ERP screens and procedures.",
      "The support chatbot guides a staff member through an unfamiliar workflow. If a question could refer to several screens, the assistant asks which one the user means before giving directions.",
      "Ask a question by typing or speaking|Clarify the intended screen|Read or listen to the suggested steps",
      "Anonymized redesign",
    ],
    [
      "Aji Broiler",
      "Commerce",
      "aji pos",
      "A poultry storefront and point of sale for retail and wholesale orders.",
      "Households order small quantities while trade customers purchase in bulk. The storefront and counter designs show how those buying patterns can share one product catalogue while applying different rates.",
      "Choose wholesale or retail ordering|Select cuts and enter the weight for each item|Review the applicable price and complete the bill at the counter",
      "Design concept",
    ],
    [
      "Subscription Billing",
      "Finance",
      "billing",
      "Merchants can monitor metered usage and anticipate overage charges.",
      "A merchant needs to know how quickly customers are consuming their plans. Daily usage, remaining allowances and plan totals show which accounts are near a limit or using less than usual.",
      "Select the billing period|Compare current usage with included units|Review projected charges and accounts needing follow-up",
      "Demo screen",
    ],
    [
      "ComputerCare",
      "Enterprise",
      "repair",
      "Repair shops can coordinate service requests, technicians and parts.",
      "A service desk can track a device from intake to handover. The workflow connects the reported fault with the person assigned to the repair and the inventory needed to finish it.",
      "Register the service request|Assign a technician and check parts|Track the repair through completion",
      "Project screen",
    ],
    [
      "InstaGrowth",
      "Analytics",
      "insta",
      "Creators can compare Instagram follower growth, reach and interactions.",
      "The dashboard helps a creator distinguish audience growth from repeat views. Comparing reach with views over the same period gives context for planning upcoming content.",
      "Select connected accounts and dates|Compare follower change, reach and views|Review hashtags and plan upcoming posts",
      "Project screen",
    ],
    [
      "Gireesh · Cinema portfolio",
      "Creative",
      "cinema",
      "A cinematic 3D portfolio for an artist’s work and creative journal.",
      "The homepage introduces the artist with a layered portrait and large display typography. Visitors can explore selected work, read the journal and find a contact route for creative collaborations.",
      "Discover the artist through a full-screen introduction|Browse work and journal entries|Find contact information for enquiries",
      "Project screen",
    ],
    [
      "Elysia · Surprise gifts",
      "Creative",
      "gift",
      "A digital gift that unfolds across a website and mobile experience.",
      "A loved one can open a personalised celebration from a phone or computer. The design brings a dedication, favourite photos and shared milestones into a single gift that can be revisited.",
      "Open the surprise|Explore a gallery of shared memories|Read the personal dedication",
      "Web and mobile concept",
    ],
    [
      "Garden of Forever",
      "Websites",
      "wedding",
      "A bilingual wedding invitation with events, venue details and RSVP.",
      "Guests can check the wedding schedule and location from a single invitation. Tamil and English options help family members read the details in their preferred language.",
      "Choose a language|Check the countdown and venue|Respond to the invitation or leave a wish",
      "Project screen",
    ],
    [
      "Dating Soul",
      "Creative",
      "dating",
      "A dating concept for adults looking for a meaningful connection.",
      "The concept puts interests and relationship preferences at the start of discovery. It shows how two adults could find common ground before deciding whether to start a conversation.",
      "Introduce yourself and your interests|Explore compatible profiles|Start a conversation after mutual interest",
      "Design concept",
    ],
    [
      "Unheard AI",
      "AI",
      "wellness",
      "A reflective space for conversation and voice journaling.",
      "The design gives people a choice between talking through a thought and recording a journal entry. Community features offer another way to connect. The experience is intended for reflection and does not provide clinical care.",
      "Choose a conversation or journal entry|Record a thought at your own pace|Explore shared experiences in the community",
      "Project screen",
    ],
    [
      "The Lost Street",
      "Creative",
      "game",
      "A tactical game interface with mission briefings, sector maps and character classes.",
      "The game lobby helps players prepare for a mission. The sector radar shows the objective, while class cards make trade-offs between speed, stealth and firepower easier to compare.",
      "Review the mission and sector threat|Compare operator abilities|Choose a class and launch the mission",
      "Game interface",
    ],
    [
      "Vexora Technologies",
      "Websites",
      "vexora",
      "A corporate website for software services, products and AI solutions.",
      "A prospective customer can move from a business need to a relevant service, explore solutions by industry and request a demonstration. The site also separates careers and resources from sales enquiries.",
      "Explore software services and products|Find solutions by industry|Request a demo or contact the team",
      "Website design",
    ],
  ];
  const fileOf = (k) =>
    "/v6/gallery/" +
    k +
    (["emi", "family", "login"].includes(k) ? ".png" : ".webp");
  const photo = (key, name) =>
    '<img loading="lazy" decoding="async" src="' +
    fileOf(key) +
    '" alt="' +
    name +
    ' interface">';
  let group = "All",
    limit = 6,
    results = [];
  const groups = ["All", ...new Set(projects.map((p) => p[1]))];
  function draw() {
    filters.innerHTML = groups
      .map(
        (k) =>
          '<button class="chip ' +
          (k === group ? "on" : "") +
          '" aria-pressed="' +
          (k === group) +
          '">' +
          k +
          "</button>",
      )
      .join("");
    const q = document
      .getElementById("projectQuery")
      .value.toLowerCase()
      .trim();
    results = projects
      .map((_, i) => i)
      .filter(
        (i) =>
          (group === "All" || projects[i][1] === group) &&
          projects[i].join(" ").toLowerCase().includes(q),
      );
    cards.innerHTML = results
      .slice(0, limit)
      .map((i) => {
        let [name, cat, keys, line] = projects[i];
        return (
          '<article><div class="shot ' +
          keys.split(" ")[0] +
          '">' +
          photo(keys.split(" ")[0], name) +
          "</div><div class=copy><small>" +
          cat +
          "</small><h3>" +
          name +
          "</h3><p>" +
          line +
          '</p><button aria-label="View ' +
          name +
          '" onclick="window.vv27.show(' +
          i +
          ')">View project <span>＋</span></button></div></article>'
        );
      })
      .join("");
    document.getElementById("cardCount").textContent = results.length
      ? Math.min(limit, results.length) + " of " + results.length + " projects"
      : "No matches. Try another keyword or category.";
    const more = document.getElementById("allProjects");
    more.hidden = results.length <= 6;
    more.textContent =
      limit === 6
        ? "Show all " + results.length + " projects"
        : "Show fewer projects";
  }
  filters.onclick = (e) => {
    if (e.target.tagName === "BUTTON") {
      group = e.target.textContent;
      limit = 6;
      draw();
      [...filters.children]
        .find((b) => b.textContent === group)
        .focus({ preventScroll: true });
    }
  };
  document.getElementById("projectQuery").oninput = () => {
    limit = 6;
    draw();
  };
  document.getElementById("allProjects").onclick = () => {
    let expand = limit === 6;
    limit = expand ? projects.length : 6;
    draw();
    if (expand) cards.children[6].querySelector("button").focus();
    else document.getElementById("work").scrollIntoView();
  };
  function show(i, n = 0) {
    let [title, cat, keys, line, purpose, steps, kind] = projects[i],
      media = keys.split(" "),
      pos = results.indexOf(i);
    modal.classList.add("projectView");
    detail.innerHTML =
      "<div class=projectHead><small>" +
      cat +
      " · " +
      kind +
      "</small><h2>" +
      title +
      "</h2></div><div class=largeShot>" +
      photo(media[n], title) +
      "</div>" +
      (media.length > 1
        ? "<div class=actions>" +
          media
            .map(
              (k, j) =>
                '<button class="chip ' +
                (n === j ? "on" : "") +
                '" onclick="window.vv27.show(' +
                i +
                "," +
                j +
                ')">' +
                {
                  emi: "EMI tracker",
                  family: "Dashboard",
                  login: "Login",
                  aji: "Storefront",
                  pos: "Point of sale",
                }[k] +
                "</button>",
            )
            .join("") +
          "</div>"
        : "") +
      "<div class=projectText><div><h3>Purpose</h3><p>" +
      purpose +
      "</p></div><div><h3>How it works</h3><ol>" +
      steps
        .split("|")
        .map((x) => "<li>" + x + "</li>")
        .join("") +
      "</ol></div></div><div class=actions>" +
      (i === 0 || i === 3
        ? '<button class=btn onclick="window.vv27.go(4);window.vv27.architecture(' +
          (i === 0 ? 0 : 1) +
          ')">Explore architecture</button>'
        : "") +
      (results.length > 1
        ? '<button class="btn solid" onclick="window.vv27.show(' +
          results[(pos + 1) % results.length] +
          ')">Next project</button>'
        : "") +
      "</div>";
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
  }
  modal.addEventListener("close", () => modal.classList.remove("projectView"), {
    signal,
  });
  draw();

  const el = (id) => document.getElementById(id),
    view = el("screen"),
    put = (id, v) => (el(id).textContent = v);
  const names = [
    "Recruiter dashboard",
    "Freelance services",
    "Developer playground",
    "Voice demo",
    "Architecture explorer",
    "Skills universe",
    "Career timeline",
    "Engineering notes",
    "Calendar draft",
    "Credentials & testimonials",
    "GitHub & demos",
    "Theme & language",
    "Site studio",
    "Job match",
    "Admission AI",
    "Projects",
    "About",
    "Contact",
    "Résumé",
    "Install app",
  ];
  const short = [
    "Review my experience and compare a job description.",
    "Plan a web, ERP or AI project and request a quote.",
    "Edit a live interface and explore system diagrams.",
  ];

  count("opens");
  el("paths").innerHTML = short
    .map(
      (x, i) =>
        '<button style="--tone:' +
        ["#ac8bff", "#4ddad8", "#f593bf"][i] +
        '" onclick="window.vv27.go(' +
        i +
        ')"><em>0' +
        (i + 1) +
        " / ↗</em><h3>" +
        names[i] +
        "</h3><small>" +
        x +
        "</small></button>",
    )
    .join("");
  function directory() {
    nav.classList.remove("open");
    detail.innerHTML =
      '<b>Explore VenkatVerse</b><input id="find" aria-label="Search screens" placeholder="Search screens…"><div id="items"></div>';
    modal.showModal();
    let list = () =>
      (el("items").innerHTML =
        names
          .map((x, i) =>
            x.toLowerCase().includes(el("find").value.toLowerCase())
              ? '<button class=entry onclick="window.vv27.go(' +
                i +
                ')">' +
                x +
                " <b>↗</b></button>"
              : "",
          )
          .join("") || "No results");
    el("find").oninput = list;
    el("find").focus();
    list();
  }
  document.addEventListener(
    "keydown",
    (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        directory();
      }
    },
    { signal },
  );
  const btn = (i) =>
      '<button class=chip onclick="window.vv27.go(' +
      i +
      ')">' +
      names[i] +
      " ↗</button>",
    links = (...ids) =>
      "<div class=actions>" + ids.map(btn).join("") + "</div>",
    box = (n, p) => "<div class=panel><b>" + n + "</b><p>" + p + "</p></div>",
    fold = (n, p) =>
      "<details><summary>" + n + "</summary><p>" + p + "</p></details>",
    field = (n, id, t = "text") =>
      '<label for="' +
      id +
      '">' +
      n +
      '</label><input required type="' +
      t +
      '" id="' +
      id +
      '">';
  const focusAreas = [
      "Backend engineering",
      "Technical leadership",
      "Applied AI",
    ],
    summary = [
      "I build PHP and CodeIgniter services, tune MySQL reports and integrate campus platforms through REST APIs.",
      "I plan delivery, review code and mentor developers across ERP modules, from requirement analysis to release.",
      "I connect Python and private language models to campus systems for guided admissions and document enquiries.",
    ];
  function tailored() {
    previewCV(el("roleChoice").selectedIndex);
  }
  const demo = `<style>
* { box-sizing: border-box; }

body {
  margin: 0;
  padding: 14px 18px;
  background: #0e1523;
  color: #f8fafc;
  font-family: 'Segoe UI', Arial, sans-serif;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.subtitle {
  font-size: 9px;
  letter-spacing: 2px;
  color: #94a3b8;
}

h2 {
  font-size: 18px;
  margin: 4px 0 0;
}

.status {
  background: #123333;
  color: #5eead4;
  padding: 6px 9px;
  border-radius: 20px;
  font-size: 9px;
}

.metrics {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.card {
  background: #182131;
  border: 1px solid #283448;
  border-radius: 8px;
  padding: 9px;
  transition: .2s ease;
}

.card:hover {
  border-color: #2dd4bf;
  transform: translateY(-2px);
}

.label {
  color: #94a3b8;
  font-size: 9px;
}

.value {
  font-size: 21px;
  font-weight: 700;
  margin: 4px 0;
}

.trend {
  font-size: 9px;
  color: #5eead4;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  margin-top: 12px;
}

.chart {
  display: flex;
  align-items: flex-end;
  justify-content: space-around;
  height: 47px;
  gap: 12px;
  margin-top: 6px;
  border-bottom: 1px solid #334155;
}

.bar {
  position: relative;
  width: 10%;
  height: var(--h);
  background: linear-gradient(#818cf8, #4f46e5);
  border-radius: 4px 4px 0 0;
  transform-origin: bottom;
  animation: grow .8s ease-out;
}

.bar:last-child {
  background: linear-gradient(#5eead4, #0d9488);
}

.bar:hover::after {
  content: attr(data-value);
  position: absolute;
  bottom: 105%;
  left: 50%;
  transform: translateX(-50%);
  background: #334155;
  color: white;
  padding: 4px 7px;
  border-radius: 4px;
  font-size: 10px;
}

.months {
  display: flex;
  justify-content: space-around;
  color: #94a3b8;
  font-size: 9px;
  margin-top: 4px;
}

footer {
  display: flex;
  justify-content: space-between;
  font-size: 9px;
  color: #94a3b8;
  margin-top: 9px;
}

@keyframes grow {
  from { transform: scaleY(0); }
  to { transform: scaleY(1); }
}

@media (prefers-reduced-motion: reduce) {
  * { animation: none; transition: none; }
}
</style>

<div class="header">
  <div>
    <div class="subtitle">CAMPUS INTELLIGENCE</div>
    <h2>ERP Analytics</h2>
  </div>
  <span class="status">● Live System</span>
</div>

<div class="metrics">
  <div class="card">
    <div class="label">STUDENTS</div>
    <div class="value">1,248</div>
    <div class="trend">↑ 12.5%</div>
  </div>

  <div class="card">
    <div class="label">ATTENDANCE</div>
    <div class="value">96.4%</div>
    <div class="trend">↑ 4.2%</div>
  </div>

  <div class="card">
    <div class="label">FACULTY</div>
    <div class="value">128</div>
    <div class="trend">Active staff</div>
  </div>
</div>

<div class="chart-header">
  <strong>Admission trends</strong>
  <span class="label">2026 – 27</span>
</div>

<div class="chart">
  <div class="bar" style="--h:42%" data-value="84"></div>
  <div class="bar" style="--h:65%" data-value="130"></div>
  <div class="bar" style="--h:53%" data-value="106"></div>
  <div class="bar" style="--h:83%" data-value="166"></div>
  <div class="bar" style="--h:72%" data-value="144"></div>
  <div class="bar" style="--h:96%" data-value="192"></div>
</div>

<div class="months">
  <span>Jan</span>
  <span>Feb</span>
  <span>Mar</span>
  <span>Apr</span>
  <span>May</span>
  <span>Jun</span>
</div>

<footer>
  <span>Powered by VenkatVerse</span>
  <span>HTML + CSS</span>
</footer>`;
  const answers = [
    "I joined eNova in July 2021 and progressed from Junior Software Developer to Lead Application Developer through three promotions.",
    "I work with PHP, CodeIgniter, MySQL, REST APIs, React and Python. I use Ollama for private AI workflows.",
    "My projects include a campus ERP serving 5,000+ users, online exams and an admission assistant.",
    "Use Interview request to suggest a time in IST. Venkat will need to confirm the meeting.",
  ];
  const topics = ["Experience", "Skills", "Projects", "Interview"];
  function ask() {
    let q = el("query").value.toLowerCase(),
      i = [
        /experience|year|team|lead|career/,
        /skill|stack|php|python|mysql/,
        /project|erp|exam|admission/,
        /interview|hire|contact|book/,
      ].findIndex((r) => r.test(q));
    put(
      "reply",
      answers[i] ||
        "Try asking about experience, skills, projects or interviews.",
    );
  }
  function voice() {
    let R = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!R)
      return put(
        "reply",
        "Voice input is unavailable here. Type your question below.",
      );
    try {
      let r = new R();
      r.lang = "en-IN";
      r.onresult = (e) => {
        el("query").value = e.results[0][0].transcript;
        ask();
      };
      r.onerror = () =>
        put(
          "reply",
          "Could not hear the question. Check microphone access or type instead.",
        );
      r.start();
      put("reply", "Listening…");
    } catch {
      put("reply", "Use text input in this browser.");
    }
  }
  const flows = [
    [
      ["Campus portal", "Staff select a report and department."],
      [
        "CodeIgniter",
        "The controller checks access and validates the filters.",
      ],
      ["MySQL", "Indexed queries retrieve academic records."],
      ["Report", "The interface renders results or offers an export."],
    ],
    [
      ["Chat UI", "An applicant asks about eligibility."],
      [
        "PHP bridge",
        "The controller starts a Python CLI process with a JSON request.",
      ],
      [
        "Python",
        "The service selects a guided step or consults local inference.",
      ],
      [
        "Portal API",
        "The application retrieves programme data and returns the answer.",
      ],
    ],
  ];
  function architecture(i) {
    el("flow").innerHTML = flows[i]
      .map(
        ([n], j) =>
          "<button onclick=\"window.vv27.put('explain',window.vv27.flows[" +
          i +
          "][" +
          j +
          '][1])">' +
          n +
          "</button>",
      )
      .join("<span>→</span>");
    put("explain", flows[i][0][1]);
  }
  function go(i) {
    modal.close();
    nav.classList.remove("open");
    count("screen" + i);
    if (i === 18) return resume();
    if (i >= 13 && i <= 17) {
      let target = ["jd", "lab", "work", "about", "contact"][i - 13];
      el(target).scrollIntoView({ block: i === 13 ? "center" : "start" });
      if (i === 13) jd.focus({ preventScroll: true });
      return;
    }
    view.hidden = false;
    [...el("paths").children].forEach((e, j) =>
      e.classList.toggle("chosen", i === j),
    );
    let h = "",
      init = () => {};
    switch (i) {
      case 0:
        h =
          "<div class=split>" +
          box(
            "Venkatesan D · Lead Application Developer",
            '5+ years · Coimbatore, India<br>BCA · RVS College of Arts and Science<br>Bharathiyar University · 2021<br><a href="https://www.linkedin.com/in/venkatesan-devaraj/">LinkedIn ↗</a><br>PHP, CodeIgniter, MySQL and private AI<br>20+ ERP modules · 3 promotions',
          ) +
          "<div><label for=roleChoice>Résumé focus</label><select id=roleChoice>" +
          focusAreas.map((x) => "<option>" + x + "</option>").join("") +
          '</select><button class="btn solid" onclick="window.vv27.tailored()">Preview tailored résumé ↗</button></div></div>' +
          "<button class=btn onclick=\"window.vv27.bridge('open-interview-request')\">Request interview</button>" +
          links(13, 6, 9, 8);
        break;
      case 1:
      case 8:
        h =
          (i === 1
            ? "<div class=grid>" +
              box("Web development", "Responsive websites and applications.") +
              box(
                "ERP integration",
                "APIs, reporting and workflow automation.",
              ) +
              box("AI assistants", "Guided enquiry and knowledge tools.") +
              "</div>"
            : "<p>Suggest a time in Indian Standard Time. The meeting is confirmed only after a reply.</p>") +
          "<form id=request><div class=split><div>" +
          field("Your name", "person") +
          field("Work email", "email", "email") +
          "</div><div>" +
          (i === 1
            ? "<label for=service>Service</label><select id=service><option>Website</option><option>ERP integration</option><option>AI assistant</option></select>" +
              field("Budget range or undecided", "budget")
            : field("Preferred date & time · IST", "slot", "datetime-local") +
              field("Company and role", "company")) +
          '</div></div><textarea aria-label="Details" id=notes placeholder="Requirements or meeting agenda"></textarea><button class="btn solid">Prepare email ↗</button><p id=feedback role=status></p><div id=draft></div></form>';
        init = () => (el("request").onsubmit = (e) => prepare(e, i));
        break;
      case 2:
        h =
          '<p>Edit the HTML and CSS to change this sample dashboard. Scripts are disabled.</p><div class=split><textarea id=code aria-label="HTML and CSS"></textarea><iframe title="Live code preview" sandbox id=output></iframe></div><button class=chip id=resetCode>Reset example</button>' +
          links(4, 10, 7);
        init = () => {
          let c = el("code");
          c.oninput = () =>
            (el("output").srcdoc =
              '<meta http-equiv="Content-Security-Policy" content="default-src ' +
              String.fromCharCode(39) +
              "none" +
              String.fromCharCode(39) +
              "; style-src " +
              String.fromCharCode(39) +
              "unsafe-inline" +
              String.fromCharCode(39) +
              '">' +
              c.value);
          el("resetCode").onclick = () => {
            c.value = demo;
            c.oninput();
          };
          el("resetCode").click();
        };
        break;
      case 3:
        h =
          "<p>Profile assistant · scripted answers. Voice input uses your browser’s recognition service when available.</p><div class=actions>" +
          topics
            .map(
              (x, j) =>
                "<button class=chip onclick=\"window.vv27.put('reply',window.vv27.answers[" +
                j +
                '])">' +
                x +
                "</button>",
            )
            .join("") +
          "</div><p id=reply aria-live=polite>" +
          answers[0] +
          '</p><form onsubmit="event.preventDefault();window.vv27.ask()"><input id=query aria-label="Question" placeholder="Which projects have you built?"><button class="btn solid">Ask →</button> <button class=btn type=button onclick="window.vv27.voice()">Voice input</button></form>' +
          links(14, 8);
        break;
      case 4:
        h =
          '<div class=actions><button class=chip onclick="window.vv27.architecture(0)">ERP reports</button><button class=chip onclick="window.vv27.architecture(1)">Admission AI</button></div><div class=flow id=flow></div><p id=explain aria-live=polite></p>';
        init = () => architecture(0);
        break;
      case 5:
        h =
          "<p>Select a skill to see where I use it.</p><div class=actions>" +
          skills
            .map(
              (s, j) =>
                '<button class=chip onclick="window.vv27.skillInfo(' +
                j +
                ')">' +
                s +
                "</button>",
            )
            .join("") +
          "</div><p id=skillText></p>" +
          links(4, 13);
        init = () => skillInfo(0);
        break;
      case 6:
        h =
          fold(
            "Junior Software Developer · July 2021 – April 2023",
            "Joined eNova and began building campus workflows in PHP and MySQL.",
          ) +
          fold(
            "Programmer · April 2023 – June 2024",
            "Built reusable modules for academic administration and connected systems through REST APIs.",
          ) +
          fold(
            "Senior Programmer · June 2024 – July 2025",
            "Took responsibility for query performance, integrations and code reviews.",
          ) +
          fold(
            "Lead Application Developer · July 2025 – Present",
            "I plan releases, mentor developers and lead work across enterprise ERP and AI-assisted applications.",
          ) +
          links(5, 0);
        break;
      case 7:
        h =
          fold(
            "How I reduced report time from 8 seconds to under 1.2",
            "I tuned MySQL queries and indexes for frequently used reports. When investigating a similar report, first record the filters and timing. Review the query plan for unnecessary scans, then compare the result rows and timing with the same filters after each change.",
          ) +
          fold(
            "Running a Python admissions assistant from PHP",
            "The PHP controller sends JSON to a Python CLI process over standard input. Python retrieves programme data through portal APIs and returns JSON. This removes the need to manage a separate web service, though each request pays a process startup cost.",
          ) +
          fold(
            "Designing multi-campus access",
            "A user may work across institutions. Resolve the selected institution on each request, check the user’s membership and scope every query accordingly. Test switching between institutions with the same session.",
          );
        break;
      case 9:
        h =
          box(
            "Career achievements",
            "Three promotions · 20+ ERP modules · 1,000+ concurrent exam candidates",
          ) +
          "<h3>Certifications</h3><p id=cert></p><h3>Testimonials</h3><p id=quote></p>" +
          links(12);
        init = () => {
          put("cert", read("cert") || "No credentials published yet.");
          put(
            "quote",
            read("quote") || "No approved recommendations published yet.",
          );
        };
        break;
      case 10:
        h =
          '<div class=actions><a class=btn href="https://github.com/Venkatesandk">GitHub profile ↗</a><a class=btn href="https://github.com/Venkatesandk?tab=repositories">Repositories ↗</a></div><p>Open GitHub to view current contributions.</p><div id=repos></div>' +
          links(15) +
          links(2);
        init = github;
        break;
      case 11:
        h =
          "<p>Personalize the palette, motion and homepage introduction on this device.</p><div class=actions>" +
          ["violet", "mint", "rose"]
            .map(
              (c) =>
                '<button class=chip data-tone="' + c + '">' + c + "</button>",
            )
            .join("") +
          "<button class=chip id=motion>Toggle animation</button><button class=chip id=lang>English / தமிழ்</button></div><p id=choice></p>" +
          links(19);
        init = () => {
          view.querySelectorAll("[data-tone]").forEach(
            (b) =>
              (b.onclick = () => {
                save("color", b.dataset.tone);
                prefs();
              }),
          );
          for (let k of ["lang", "motion"])
            el(k).onclick = () => {
              save(k, read(k) ? "" : "1");
              prefs();
              root.syncMotion();
            };
          prefs();
        };
        break;
      case 12:
        h =
          "<p>Local editor and activity on this browser only. Changes stay on this device.</p><div class=grid>" +
          box("Page opens", read("opens")) +
          box("Recruiter views", read("screen0") || "0") +
          box("Interview form views", read("screen8") || "0") +
          "</div><form id=editor>" +
          ["bio", "cert", "quote"]
            .map(
              (k, j) =>
                '<label for="edit' +
                k +
                '">' +
                [
                  "English introduction",
                  "Certification and issuer",
                  "Approved testimonial and attribution",
                ][j] +
                '</label><textarea id="edit' +
                k +
                '"></textarea>',
            )
            .join("") +
          '<button class="btn solid">Save on device</button><p id=saved role=status></p></form>' +
          links(9, 11);
        init = editor;
        break;
      case 19:
        h =
          '<p id=installState>Use your browser menu to install this site or add it to your home screen where supported. Bookmark the site for quick access. This Next.js edition requires an internet connection.</p><button class=btn id=installBtn hidden style="display:none">Install</button>';
        init = installUI;
        break;
    }
    view.innerHTML =
      '<div class=row><button class=tag onclick="window.vv27.directory()">All screens ↗</button><button aria-label="Close screen" onclick="window.vv27.view.hidden=true;window.vv27.el(\'hub\').scrollIntoView()">Close ×</button></div><h2>' +
      names[i] +
      "</h2>" +
      h;
    init();
    view.scrollIntoView();
  }
  function skillInfo(j) {
    put(
      "skillText",
      skills[j] +
        " · " +
        (j < 4 || j === 12
          ? "Campus ERP services and reporting"
          : j >= 8 && j <= 10
            ? "Admission AI and private inference"
            : j === 11
              ? "Online examination media storage"
              : j === 16
                ? "Version control and team delivery"
                : "Web interfaces and dashboards"),
    );
  }
  function prepare(e, i) {
    e.preventDefault();
    let when = i === 8 ? new Date(el("slot").value + "+05:30") : null;
    if (when && !(when > Date.now()))
      return put("feedback", "Select a future date in IST.");
    let subject = when
      ? "Interview request — " + el("company").value
      : "Quote request — " + el("service").value;
    let body =
      "Hello Venkat,\n\n" +
      subject +
      "\n" +
      (when
        ? "Proposed time: " + el("slot").value.replace("T", " ") + " IST"
        : "Budget: " + el("budget").value) +
      "\n" +
      el("notes").value +
      "\n\n" +
      el("person").value +
      "\n" +
      el("email").value;
    put(
      "feedback",
      "Review and send this draft in your email app. Nothing has been sent.",
    );
    let d = el("draft");
    d.innerHTML =
      '<textarea readonly rows=7 aria-label="Draft email"></textarea><a class="btn solid">Open email app ↗</a> ';
    d.firstChild.value = body;
    d.querySelector("a").href =
      "mailto:venkatvs131@gmail.com?subject=" +
      encodeURIComponent(subject) +
      "&body=" +
      encodeURIComponent(body);
    if (when) {
      let stamp = (x) =>
          x.toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z",
        a = document.createElement("a");
      a.download = "interview-request.ics";
      a.className = "btn";
      a.textContent = "Save tentative calendar hold";
      a.href =
        "data:text/calendar;charset=utf-8," +
        encodeURIComponent(
          [
            "BEGIN:VCALENDAR",
            "VERSION:2.0",
            "PRODID:-//VenkatVerse//Interview//EN",
            "BEGIN:VEVENT",
            "UID:" + Date.now() + "@venkatverse",
            "STATUS:TENTATIVE",
            "DTSTAMP:" + stamp(new Date()),
            "DTSTART:" + stamp(when),
            "DTEND:" + stamp(new Date(+when + 1800000)),
            "SUMMARY:Interview with Venkatesan D (unconfirmed)",
            "END:VEVENT",
            "END:VCALENDAR",
            "",
          ].join("\r\n"),
        );
      d.append(a);
    }
  }
  async function github() {
    let dest = el("repos");
    dest.textContent = "Loading public repositories…";
    try {
      let res = await fetch(
        "https://api.github.com/users/Venkatesandk/repos?sort=updated&per_page=4",
        { signal: AbortSignal.timeout(5000) },
      );
      if (!res.ok) throw Error();
      let list = await res.json();
      dest.textContent = list.length ? "" : "No public repositories returned.";
      for (let x of list) {
        let a = document.createElement("a");
        a.className = "entry";
        a.href =
          "https://github.com/Venkatesandk/" + encodeURIComponent(x.name);
        a.textContent = x.name + " · " + (x.language || "Repository") + " ↗";
        dest.append(a);
      }
    } catch {
      dest.textContent = "Live list unavailable. Use the GitHub links above.";
    }
  }
  const intro = root.querySelector(".intro p"),
    original = intro.textContent;
  function prefs() {
    let ta = !!read("lang");
    root.dataset.color = read("color") || "violet";
    root.classList.toggle("paused", !!read("motion"));
    root.classList.toggle("light", !!read("light"));
    theme.textContent = read("light") ? "☾" : "☼";
    intro.lang = ta ? "ta" : "en";
    intro.textContent = ta
      ? "கல்லூரிகளின் மாணவர் சேர்க்கை, தேர்வுகள் மற்றும் ஊதிய நிர்வாகத்திற்கான மென்பொருளையும் தனியார் செயற்கை நுண்ணறிவுக் கருவிகளையும் உருவாக்குகிறேன்."
      : read("bio") || original;
    root.querySelector(".status").textContent = ta
      ? "மூத்த மற்றும் தலைமைப் பணிகளுக்குத் தயார்"
      : "Open to senior & lead roles";
    root.querySelector(".intro .solid").textContent = ta
      ? "திட்டங்கள் ↓"
      : "Explore work ↓";
    if (el("choice"))
      put(
        "choice",
        root.dataset.color +
          " · " +
          (ta ? "தமிழ்" : "English") +
          " · " +
          (read("motion") ? "Paused" : "Animated"),
      );
  }
  theme.onclick = () => {
    save("light", read("light") ? "" : "1");
    prefs();
  };
  prefs();
  function editor() {
    let keys = ["bio", "cert", "quote"];
    for (let k of keys)
      el("edit" + k).value = read(k) || (k === "bio" ? original : "");
    el("editor").onsubmit = (e) => {
      e.preventDefault();
      for (let k of keys) save(k, el("edit" + k).value.trim());
      prefs();
      put("saved", "Saved locally.");
    };
  }
  el("compare").onclick = () => {
    let s = jd.value
      .toLowerCase()
      .replace(/ci\s*[34]/g, "codeigniter")
      .replace(/nextjs/g, "next.js")
      .replace(/reactjs/g, "react")
      .replace(/nodejs/g, "node.js")
      .replace(/php[78]/g, "php")
      .replace(/codeigniter[34]/g, "codeigniter");
    let seen = [
      ...skills,
      "Java",
      "Spring",
      "Laravel",
      "Node.js",
      "Angular",
      "Docker",
      "Kubernetes",
      "Golang",
      "Azure",
      "C#",
      "Ruby",
      "Rust",
      "Symfony",
      "Django",
      "GraphQL",
    ].filter((k) =>
      (" " + s + " ")
        .split(k.toLowerCase())
        .some(
          (x, i, a) =>
            i < a.length - 1 &&
            !/[a-z0-9]$/.test(x) &&
            !/^([a-z])/.test(a[i + 1]),
        ),
    );
    let yes = seen.filter((x) => skills.includes(x)),
      missing = seen.filter((x) => !skills.includes(x)),
      pct = Math.round((100 * yes.length) / seen.length);
    if (!seen.length)
      return put(
        "result",
        "Enter a description with recognized technology keywords.",
      );
    result.innerHTML =
      "<b>" +
      pct +
      "% keyword overlap · " +
      yes.length +
      " of " +
      seen.length +
      '</b><div class=bar><div style="width:' +
      pct +
      '%"></div></div>Matched: ' +
      (yes.join(", ") || "None") +
      "<br>Unlisted: " +
      (missing.join(", ") || "None") +
      "<br><small>Only recognized terms count. This is not a hiring score.</small>";
  };
  let promptEvent;
  function installUI() {
    if (promptEvent && el("installBtn")) {
      let b = el("installBtn");
      b.hidden = false;
      b.style.display = "inline-flex";
      b.onclick = async () => {
        await promptEvent.prompt();
        promptEvent = null;
        b.style.display = "none";
      };
    }
  }
  window.addEventListener(
    "beforeinstallprompt",
    (e) => {
      e.preventDefault();
      promptEvent = e;
      installUI();
    },
    { signal },
  );

  el("hub").insertAdjacentHTML(
    "beforeend",
    '<div class=actions style="margin-top:24px">' +
      [3, 4, 5, 7, 10, 11].map(btn).join("") +
      "</div>",
  );

  const profiles = [
    {
      file: "Venkatesan-D-PHP-Backend.pdf",
      sections: [
        [
          "Professional Summary",
          [
            "Lead Application Developer with 5+ years of experience building education ERP systems using PHP, CodeIgniter and MySQL. I design REST APIs, tune database queries and lead production releases.",
          ],
        ],
        [
          "Professional Experience",
          [
            "eNova Software and Hardware Solutions Pvt Ltd",
            "Lead Application Developer | July 2025 - Present",
            "Senior Programmer | June 2024 - July 2025",
            "Programmer | April 2023 - June 2024",
            "Junior Software Developer | July 2021 - April 2023",
            "- Lead a team of five developers, break requirements into tasks, review code and coordinate testing and production releases.",
            "- Developed 20+ ERP modules for 5,000+ institutional users across admissions, academic records, examinations and administration.",
            "- Reduced MySQL report execution time from 8 seconds to under 1.2 seconds by tuning queries and indexes.",
          ],
        ],
        [
          "Technical Skills",
          [
            "Backend: PHP 7/8, CodeIgniter 3/4, MVC, HMVC, RESTful APIs, JSON, Python",
            "Database: MySQL, MariaDB, SQL, indexing, query optimization",
            "Frontend: JavaScript, jQuery, AJAX, HTML, CSS, Bootstrap, React, Next.js, TypeScript",
            "Tools and infrastructure: Git, AWS EC2, Amazon S3, Ollama, vLLM",
          ],
        ],
        [
          "Selected Projects",
          [
            "- Online examinations: Built assessment and proctoring workflows for 1,000+ concurrent candidates with media storage on Amazon S3.",
            "- Admission AI: Connected a CodeIgniter portal to a Python CLI using JSON and REST APIs to guide applicants through programme selection and eligibility checks.",
            "- HRMS and payroll: Integrated biometric attendance through REST APIs for 200+ employees across four branches.",
          ],
        ],
        [
          "Education",
          [
            "Bachelor of Computer Applications (BCA) - Web Development",
            "RVS College of Arts and Science | Bharathiyar University | 2021",
          ],
        ],
      ],
    },
    {
      file: "Venkatesan-D-Technical-Leadership.pdf",
      sections: [
        [
          "Professional Summary",
          [
            "Lead Application Developer with 5+ years of experience delivering enterprise applications. I lead five developers, translate campus requirements into release plans and review PHP and MySQL changes.",
          ],
        ],
        [
          "Professional Experience",
          [
            "eNova Software and Hardware Solutions Pvt Ltd",
            "Lead Application Developer | July 2025 - Present",
            "Senior Programmer | June 2024 - July 2025",
            "Programmer | April 2023 - June 2024",
            "Junior Software Developer | July 2021 - April 2023",
            "- Lead a team of five developers, break requirements into tasks, review code and coordinate testing and production releases.",
            "- Developed 20+ ERP modules for 5,000+ institutional users across admissions, academic records, examinations and administration.",
            "- Reduced MySQL report execution time from 8 seconds to under 1.2 seconds by tuning queries and indexes.",
          ],
        ],
        [
          "Technical Skills",
          [
            "Backend: PHP 7/8, CodeIgniter 3/4, MVC, HMVC, RESTful APIs, JSON, Python",
            "Database: MySQL, MariaDB, SQL, indexing, query optimization",
            "Frontend: JavaScript, jQuery, AJAX, HTML, CSS, Bootstrap, React, Next.js, TypeScript",
            "Tools and infrastructure: Git, AWS EC2, Amazon S3, Ollama, vLLM",
          ],
        ],
        [
          "Selected Projects",
          [
            "- Online examinations: Built assessment and proctoring workflows for 1,000+ concurrent candidates with media storage on Amazon S3.",
            "- Admission AI: Connected a CodeIgniter portal to a Python CLI using JSON and REST APIs to guide applicants through programme selection and eligibility checks.",
            "- HRMS and payroll: Integrated biometric attendance through REST APIs for 200+ employees across four branches.",
          ],
        ],
        [
          "Education",
          [
            "Bachelor of Computer Applications (BCA) - Web Development",
            "RVS College of Arts and Science | Bharathiyar University | 2021",
          ],
        ],
      ],
    },
    {
      file: "Venkatesan-D-Applied-AI.pdf",
      sections: [
        [
          "Professional Summary",
          [
            "Lead Application Developer with 5+ years in software development. I integrate private AI tools with PHP applications using Python, Ollama and institutional APIs for admissions guidance.",
          ],
        ],
        [
          "Professional Experience",
          [
            "eNova Software and Hardware Solutions Pvt Ltd",
            "Lead Application Developer | July 2025 - Present",
            "Senior Programmer | June 2024 - July 2025",
            "Programmer | April 2023 - June 2024",
            "Junior Software Developer | July 2021 - April 2023",
            "- Lead a team of five developers, break requirements into tasks, review code and coordinate testing and production releases.",
            "- Developed 20+ ERP modules for 5,000+ institutional users across admissions, academic records, examinations and administration.",
            "- Reduced MySQL report execution time from 8 seconds to under 1.2 seconds by tuning queries and indexes.",
          ],
        ],
        [
          "Technical Skills",
          [
            "Backend: PHP 7/8, CodeIgniter 3/4, MVC, HMVC, RESTful APIs, JSON, Python",
            "Database: MySQL, MariaDB, SQL, indexing, query optimization",
            "Frontend: JavaScript, jQuery, AJAX, HTML, CSS, Bootstrap, React, Next.js, TypeScript",
            "Tools and infrastructure: Git, AWS EC2, Amazon S3, Ollama, vLLM",
          ],
        ],
        [
          "Selected Projects",
          [
            "- Admission AI: Connected a CodeIgniter portal to a Python CLI using JSON and REST APIs to guide applicants through programme selection and eligibility checks.",
            "- Online examinations: Built assessment and proctoring workflows for 1,000+ concurrent candidates with media storage on Amazon S3.",
            "- HRMS and payroll: Integrated biometric attendance through REST APIs for 200+ employees across four branches.",
          ],
        ],
        [
          "Education",
          [
            "Bachelor of Computer Applications (BCA) - Web Development",
            "RVS College of Arts and Science | Bharathiyar University | 2021",
          ],
        ],
      ],
    },
  ];
  function previewCV(i = 0) {
    const cv = profiles[i];
    modal.classList.add("paper");
    detail.innerHTML =
      '<div class=cvtools><select aria-label="Résumé focus" id=focusCV>' +
      focusAreas
        .map(
          (r, j) =>
            "<option " + (j === i ? "selected" : "") + ">" + r + "</option>",
        )
        .join("") +
      '</select><button id=downloadCV class="btn solid">Download PDF ↓</button></div><div class=sheet><h2>Venkatesan D</h2><b>Lead Application Developer</b><p>Coimbatore, India · +91 96882 13541 · venkatvs131@gmail.com<br><a href="https://www.linkedin.com/in/venkatesan-devaraj/">linkedin.com/in/venkatesan-devaraj/</a><br>github.com/Venkatesandk · venkatverse.vercel.app</p>' +
      cv.sections
        .map(
          ([title, items]) =>
            "<h3>" +
            title +
            "</h3>" +
            items.map((t) => "<p>" + t + "</p>").join(""),
        )
        .join("") +
      "</div>";
    el("downloadCV").onclick = () => download(i);
    el("focusCV").onchange = (e) => previewCV(e.target.selectedIndex);
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
  }
  modal.addEventListener(
    "close",
    () => {
      if (!modal.open) modal.classList.remove("paper");
    },
    { signal },
  );
  function switchCV(i) {
    let area = el("cvPanel");
    area
      .querySelectorAll("button")
      .forEach((b, j) => b.setAttribute("aria-pressed", i === j));
    put("pitch", profiles[i].sections[0][1][0]);
    el("pdfLink").onclick = () => download(i);
    el("cvOpen").onclick = () => previewCV(i);
  }
  switchCV(0);

  window.vv27 = {
    directory,
    resume,
    switchCV,
    go,
    bridge,
    modal,
    ans,
    show,
    architecture,
    put,
    flows,
    tailored,
    answers,
    voice,
    skillInfo,
    view,
    el,
    ask,
  };
  return () => {
    controller.abort();
    delete window.vv27;
  };
}
