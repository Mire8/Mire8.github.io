(function () {
  const data = window.PORTFOLIO_DATA;
  if (!data) return;

  const root = document.documentElement;
  const rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  const liveStatus = document.getElementById("live-status");
  const announce = (msg) => {
    if (!liveStatus) return;
    liveStatus.textContent = "";
    requestAnimationFrame(() => {
      liveStatus.textContent = msg;
    });
  };

  function copyWithFeedback(value, buttonEl, idleLabel) {
    const done = () => {
      announce(`Copied ${value}`);
      if (!buttonEl) return;
      buttonEl.textContent = "copied";
      buttonEl.classList.add("copied");
      clearTimeout(buttonEl._copyTimer);
      buttonEl._copyTimer = setTimeout(() => {
        buttonEl.textContent = idleLabel;
        buttonEl.classList.remove("copied");
      }, 1800);
    };
    const legacyCopy = () => {
      try {
        const ta = document.createElement("textarea");
        ta.value = value;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      } catch {}
      done();
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).then(done).catch(legacyCopy);
    } else {
      legacyCopy();
    }
  }

  function hydrateSidebar() {
    const p = data.profile;
    document.getElementById("profile-role").textContent = p.role;
    if (p.openToWork) {
      const badge = el("span", "open-badge", "Open to work");
      document.getElementById("profile-role").after(badge);
    }
    document.getElementById("profile-tagline").textContent = p.tagline;

    const line = document.getElementById("side-contact-line");
    line.innerHTML = "";
    const mail = el("a", "", p.email);
    mail.href = `mailto:${p.email}`;
    line.appendChild(mail);

    const copyBtn = el("button", "copy-pill", "copy");
    copyBtn.type = "button";
    copyBtn.setAttribute("aria-label", "Copy email address");
    copyBtn.addEventListener("click", () => copyWithFeedback(p.email, copyBtn, "copy"));
    line.appendChild(copyBtn);

    const tel = el("a", "", p.phone);
    tel.href = `tel:${p.phone}`;
    line.appendChild(tel);

    const soc = document.getElementById("side-socials");
    soc.innerHTML = "";

    const makeIconLink = (href, label, svgPath, external) => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = href;
      if (external) {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
      }
      a.setAttribute("aria-label", label);
      if (svgPath) {
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 24 24");
        svg.setAttribute("aria-hidden", "true");
        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("d", svgPath);
        svg.appendChild(path);
        a.appendChild(svg);
      }
      a.appendChild(document.createTextNode(label));
      li.appendChild(a);
      return li;
    };

    if (p.github) {
      soc.appendChild(
        makeIconLink(
          p.github,
          "GitHub",
          "M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z",
          true
        )
      );
    }
    soc.appendChild(
      makeIconLink(
        p.linkedin,
        "LinkedIn",
        "M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75Zm6.5 0h3.8v1.6h.06c.53-1 1.82-2.05 3.75-2.05 4 0 4.74 2.6 4.74 6V21h-4v-5c0-1.2-.02-2.75-1.7-2.75-1.7 0-1.96 1.3-1.96 2.65V21h-4V9.75Z",
        true
      )
    );
    if (p.x) {
      soc.appendChild(
        makeIconLink(
          p.x,
          "X",
          "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z",
          true
        )
      );
    }
    soc.appendChild(makeIconLink(p.odooProfile, "Odoo Profile ↗", "", true));
    soc.appendChild(makeIconLink("cv.html", "Printable CV", "", false));
  }

  function hydrateHeroAndMarquee() {
    const statsEl = document.getElementById("hero-stats");
    statsEl.innerHTML = "";
    data.heroStats.forEach((st) => {
      const box = el("div", "stat");
      const b = el("b", "", `${st.prefix}${st.to}${st.suffix}`);
      b.dataset.to = String(st.to);
      if (st.prefix) b.dataset.pre = st.prefix;
      if (st.suffix) b.dataset.suf = st.suffix;
      box.appendChild(b);
      box.appendChild(el("span", "", st.label));
      statsEl.appendChild(box);
    });

    const mt = document.getElementById("marquee-track");
    mt.innerHTML = "";
    data.marqueeSkills.forEach((s) => mt.appendChild(el("span", "", s)));
    // Duplicate once for seamless loop
    data.marqueeSkills.forEach((s) => {
      const clone = el("span", "", s);
      clone.setAttribute("aria-hidden", "true");
      mt.appendChild(clone);
    });
  }

  function hydrateAbout() {
    const copy = document.getElementById("about-copy");
    copy.innerHTML = "";
    data.aboutParagraphs.forEach((text, i) => {
      const p = document.createElement("p");
      if (i === 1) {
        p.appendChild(document.createTextNode("I’m also "));
        const certA = el("a", "", "Odoo 18 & 19 Functional certified");
        certA.href = "#certifications";
        p.appendChild(certA);
        p.appendChild(
          document.createTextNode(
            ". As CTO at Twinkle PLC I adapted Odoo ERP to Ethiopian tax and commercial regulations, including database migrations and Ministry of Revenue e-tax API studies. I’m also exploring AI-assisted workflows with Cursor and LM Studio."
          )
        );
      } else if (i === 2) {
        p.appendChild(
          document.createTextNode(
            "Away from the screen I enjoy car mechanics and electrical troubleshooting, ancient history, and how mobile networks work. I’m looking for my next Flutter role, so if you’re hiring, "
          )
        );
        const talkA = el("a", "", "let’s talk");
        talkA.href = "#contact";
        p.appendChild(talkA);
        p.appendChild(document.createTextNode("."));
      } else {
        p.textContent = text;
      }
      copy.appendChild(p);
    });

    const readiness = document.getElementById("readiness-grid");
    readiness.innerHTML = "";
    data.flutterReadiness.forEach((r) => {
      const card = el("article", "readiness-card");
      card.appendChild(el("h3", "", r.title));
      card.appendChild(el("p", "", r.detail));
      readiness.appendChild(card);
    });
  }

  function hydrateExperience() {
    const list = document.getElementById("experience-list");
    list.innerHTML = "";
    data.experience.forEach((exp) => {
      const li = el("li", "card");
      li.appendChild(el("div", "when", exp.when));
      const right = el("div");
      const h3 = el("h3");
      h3.textContent = `${exp.role} `;
      h3.appendChild(el("span", "", `· ${exp.company}`));
      right.appendChild(h3);
      right.appendChild(el("p", "", exp.summary));
      const tags = el("ul", "tags");
      exp.tags.forEach((t) => tags.appendChild(el("li", "", t)));
      right.appendChild(tags);
      li.appendChild(right);
      list.appendChild(li);
    });
  }

  function hydrateConcepts() {
    const list = document.getElementById("concepts-list");
    if (!list || !data.concepts) return;
    list.innerHTML = "";
    data.concepts.forEach((item) => {
      const li = el("li", "card");
      li.appendChild(el("div", "when", item.when));
      const right = el("div");
      right.appendChild(el("h3", "", item.title));
      right.appendChild(el("p", "", item.summary));
      const tags = el("ul", "tags");
      item.tags.forEach((t) => tags.appendChild(el("li", "", t)));
      right.appendChild(tags);
      const link = el("a", "concept-shot");
      link.href = item.image;
      link.target = "_blank";
      link.rel = "noopener";
      const img = el("img");
      img.src = item.image;
      img.alt = item.imageAlt;
      img.loading = "lazy";
      img.width = 1600;
      img.height = 1000;
      link.appendChild(img);
      right.appendChild(link);
      li.appendChild(right);
      list.appendChild(li);
    });
  }

  function hydrateSelectedWork() {
    const list = document.getElementById("selected-work-list");
    list.innerHTML = "";

    data.selectedWork.forEach((item, idx) => {
      const li = el("li", "card");
      li.appendChild(el("div", "when", item.when));

      const right = el("div");
      right.appendChild(el("h3", "", item.title));
      right.appendChild(el("p", "", item.summary));

      const tags = el("ul", "tags");
      item.tags.forEach((t) => tags.appendChild(el("li", "", t)));
      right.appendChild(tags);

      if (item.image) {
        const link = el("a", "concept-shot");
        link.href = item.image;
        link.target = "_blank";
        link.rel = "noopener";
        const img = el("img");
        img.src = item.image;
        img.alt = item.imageAlt || item.title;
        img.loading = "lazy";
        img.width = 1600;
        img.height = 1000;
        link.appendChild(img);
        right.appendChild(link);
        if (item.imageNote) right.appendChild(el("p", "shot-note", item.imageNote));
      }

      if (!item.flow) {
        li.appendChild(right);
        list.appendChild(li);
        return;
      }

      const drawerId = `drawer-${item.id}`;
      const toggle = el("button", "drawer-toggle", "System flow");
      toggle.type = "button";
      toggle.setAttribute("aria-expanded", idx === 0 ? "true" : "false");
      toggle.setAttribute("aria-controls", drawerId);
      right.appendChild(toggle);

      const drawer = el("div", `arch-drawer${idx === 0 ? " open" : ""}`);
      drawer.id = drawerId;

      const flowPanel = el("div", "flow-panel");
      const flowDiagram = el("div", "flow-diagram");
      item.flow.forEach((step, sIdx) => {
        flowDiagram.appendChild(el("span", "flow-node", step));
        if (sIdx < item.flow.length - 1) {
          const arrow = el("span", "flow-arrow");
          arrow.setAttribute("aria-hidden", "true");
          flowDiagram.appendChild(arrow);
        }
      });
      flowPanel.appendChild(flowDiagram);
      const note = el("p", "", item.architectureNote);
      note.style.marginTop = "10px";
      note.style.fontSize = "0.86rem";
      flowPanel.appendChild(note);

      drawer.appendChild(flowPanel);

      toggle.addEventListener("click", () => {
        const isOpen = drawer.classList.toggle("open");
        toggle.setAttribute("aria-expanded", String(isOpen));
      });

      right.appendChild(drawer);
      li.appendChild(right);
      list.appendChild(li);
    });
  }

  const getOdooCerts = () =>
    Array.isArray(data.odooCertificates) && data.odooCertificates.length
      ? data.odooCertificates
      : [data.odooCertificate];

  function hydrateCertsAndStack() {
    const flipsWrap = document.getElementById("odoo-flips");
    const certs = getOdooCerts();
    if (flipsWrap) {
      flipsWrap.innerHTML = "";
      certs.forEach((c, idx) => {
        const cardWrap = el("div", "flip-wrap");

        const btn = el("button", "flip");
        btn.type = "button";
        btn.id = c.id ? `flip-${c.id}` : `odoo-flip-${idx}`;
        btn.setAttribute("aria-pressed", "false");
        btn.setAttribute(
          "aria-label",
          `${c.title}. Press to flip the card and see the certificate details.`
        );

        const fi = el("span", "fi");
        const ff = el("span", `ff${idx === 0 ? " ff-latest" : ""}`);
        if (c.badge) ff.appendChild(el("span", "cert-badge", c.badge));
        ff.appendChild(el("b", "", c.title));
        ff.appendChild(
          el("small", "", c.frontMeta || `${c.issuer} · Issued ${c.date} · tap to flip`)
        );

        const fb = el("span", "fb");
        fb.appendChild(el("b", "", `Certificate ${c.certNumber}`));
        fb.appendChild(
          el("span", "", `Issued ${c.date}${c.xp ? ` · ${c.xp}` : ""}`)
        );
        if (c.backDetail) fb.appendChild(el("small", "", c.backDetail));

        fi.appendChild(ff);
        fi.appendChild(fb);
        btn.appendChild(fi);
        btn.addEventListener("click", () => {
          btn.setAttribute("aria-pressed", String(btn.classList.toggle("on")));
        });
        cardWrap.appendChild(btn);

        const actionRow = el("div", "cert-card-actions");
        const viewBtn = el("button", "lnk", "View certificate");
        viewBtn.type = "button";
        viewBtn.dataset.certId = c.id || String(idx);
        viewBtn.setAttribute("aria-label", `View ${c.title} certificate`);
        actionRow.appendChild(viewBtn);
        if (c.pdfUrl) {
          const pdfLink = el("a", "lnk", "Certificate PDF ↗");
          pdfLink.href = c.pdfUrl;
          pdfLink.target = "_blank";
          pdfLink.rel = "noopener noreferrer";
          actionRow.appendChild(pdfLink);
        }
        if (c.profileUrl) {
          const verifyLink = el("a", "lnk", "Verify on Odoo ↗");
          verifyLink.href = c.profileUrl;
          verifyLink.target = "_blank";
          verifyLink.rel = "noopener noreferrer";
          actionRow.appendChild(verifyLink);
        }
        cardWrap.appendChild(actionRow);

        flipsWrap.appendChild(cardWrap);
      });
    }

    const list = document.getElementById("certs-list");
    list.innerHTML = "";
    data.certifications
      .filter((c) => !c.url)
      .forEach((c) => {
        const li = el("li", "card");
        li.appendChild(el("div", "when", c.when));
        const right = el("div");
        const h3 = el("h3");
        h3.textContent = c.title;
        if (c.issuer && c.issuer !== c.when) {
          h3.appendChild(el("span", "", ` · ${c.issuer}`));
        }
        right.appendChild(h3);
        li.appendChild(right);
        list.appendChild(li);
      });

    const odoo18 = certs.find((c) => c.xp) || data.odooCertificate;
    document.getElementById("odoo-xp-note").textContent =
      odoo18.xp
        ? `${odoo18.xp} · ${odoo18.rank} · Completed: ${odoo18.completedModules}`
        : "";

    document.getElementById("edu-line").textContent =
      `Education: ${data.education.summary}.`;

    const stackEl = document.getElementById("stack-table");
    stackEl.innerHTML = "";
    data.stackIndex.forEach((s) => {
      const row = el("div", "stack-row");
      row.appendChild(el("div", "stack-k", s.group));
      row.appendChild(el("div", "stack-v", s.items));
      stackEl.appendChild(row);
    });
  }

  function hydrateContactAndArchive() {
    const p = data.profile;
    const ctas = document.getElementById("contact-ctas");
    ctas.innerHTML = "";

    const mailBtn = el("a", "cta solid", "Email Mihretab");
    mailBtn.href = `mailto:${p.email}`;
    ctas.appendChild(mailBtn);

    const copyEmailBtn = el("button", "cta", `Copy ${p.email}`);
    copyEmailBtn.type = "button";
    copyEmailBtn.addEventListener("click", () =>
      copyWithFeedback(p.email, copyEmailBtn, `Copy ${p.email}`)
    );
    ctas.appendChild(copyEmailBtn);

    const cvBtn = el("a", "cta", "Printable CV");
    cvBtn.href = "cv.html";
    ctas.appendChild(cvBtn);

    const channels = document.getElementById("contact-channels");
    channels.innerHTML = "";
    const makeChannel = (href, label, svgPath, external) => {
      const a = el("a", "channel-chip");
      a.href = href;
      if (external) {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
      }
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("aria-hidden", "true");
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", svgPath);
      svg.appendChild(path);
      a.appendChild(svg);
      a.appendChild(document.createTextNode(label));
      return a;
    };

    channels.appendChild(
      makeChannel(
        `tel:${p.phone}`,
        p.phone,
        "M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2Z",
        false
      )
    );
    if (p.whatsapp) {
      channels.appendChild(
        makeChannel(
          p.whatsapp,
          "WhatsApp",
          "M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.26-1.38c1.45.79 3.08 1.21 4.78 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2Zm5.76 14.08c-.24.68-1.41 1.3-1.95 1.38-.5.07-1.13.1-1.82-.11-.42-.13-.96-.31-1.66-.61-2.92-1.26-4.83-4.21-4.97-4.4-.15-.2-1.19-1.58-1.19-3.01s.75-2.14 1.02-2.43c.27-.29.59-.36.79-.36h.57c.18 0 .43-.07.67.51.25.6.85 2.07.92 2.22.07.15.12.32.02.52-.1.2-.15.32-.3.49-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.17.3.76 1.25 1.63 2.02 1.12 1 2.06 1.31 2.36 1.46.3.15.47.13.65-.08.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.96.3.15.5.22.57.34.08.12.08.7-.16 1.38Z",
          true
        )
      );
    }
    if (p.telegram) {
      channels.appendChild(
        makeChannel(
          p.telegram,
          "Telegram",
          "M9.78 18.65 10.06 14.2l8.14-7.35c.35-.31-.08-.48-.55-.18L7.6 13.01 3.26 11.65c-.94-.3-.95-.94.2-1.39L20.4 3.74c.78-.34 1.46.19 1.2 1.38l-2.88 13.56c-.21.96-.79 1.2-1.6.75l-4.42-3.26-2.13 2.05c-.24.24-.44.44-.79.43Z",
          true
        )
      );
    }
    channels.appendChild(
      makeChannel(
        p.linkedin,
        "LinkedIn",
        "M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75Zm6.5 0h3.8v1.6h.06c.53-1 1.82-2.05 3.75-2.05 4 0 4.74 2.6 4.74 6V21h-4v-5c0-1.2-.02-2.75-1.7-2.75-1.7 0-1.96 1.3-1.96 2.65V21h-4V9.75Z",
        true
      )
    );
    if (p.github) {
      channels.appendChild(
        makeChannel(
          p.github,
          "GitHub",
          "M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z",
          true
        )
      );
    }
    if (p.x) {
      channels.appendChild(
        makeChannel(
          p.x,
          "X",
          "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z",
          true
        )
      );
    }

    const qrCard = document.getElementById("contact-qr-card");
    qrCard.innerHTML = "";
    const qrFrame = el("div", "qr-frame");
    const qrImg = document.createElement("img");
    qrImg.src = p.qrSvgPath;
    qrImg.alt = `QR code linking to ${p.websiteUrl}`;
    qrFrame.appendChild(qrImg);
    qrCard.appendChild(qrFrame);
    qrCard.appendChild(el("div", "qr-caption", "Scan to open mire8.github.io"));
    const dlLink = el("a", "qr-download", "Download QR (PNG)");
    dlLink.href = p.qrPngPath;
    dlLink.download = "mihretab-portfolio-qr.png";
    qrCard.appendChild(dlLink);

    const tbody = document.getElementById("archive-body");
    tbody.innerHTML = "";
    data.archive.forEach((r) => {
      const tr = document.createElement("tr");
      tr.appendChild(el("td", "", r.when));
      tr.appendChild(el("td", "", r.project));
      tr.appendChild(el("td", "hm", r.org));
      tr.appendChild(el("td", "hm", r.stack));
      tbody.appendChild(tr);
    });

    const footer = document.getElementById("footer-copy");
    footer.innerHTML = "";
    footer.appendChild(
      document.createTextNode(
        `Built by Mihretab Melak · ${p.location} · `
      )
    );
    const clockSpan = el("span", "", "");
    clockSpan.id = "eat-clock";
    footer.appendChild(clockSpan);

    const updateClock = () => {
      try {
        const t = new Intl.DateTimeFormat("en-GB", {
          timeZone: p.timezone,
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(new Date());
        clockSpan.textContent = `${t} EAT`;
      } catch {
        clockSpan.textContent = "EAT";
      }
    };
    updateClock();
    setInterval(updateClock, 30000);
  }

  function setupInteractions() {
    // Pointer glow
    window.addEventListener(
      "pointermove",
      (e) => {
        root.style.setProperty("--x", `${e.clientX}px`);
        root.style.setProperty("--y", `${e.clientY}px`);
      },
      { passive: true }
    );

    // Scroll progress + nav spy
    const progress = document.getElementById("scroll-progress");
    const links = Array.from(document.querySelectorAll(".nl"));
    const secs = links.map((a) => document.querySelector(a.getAttribute("href")));

    function spy() {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      progress.style.width = `${max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0}%`;

      const y = window.innerHeight * 0.35;
      let cur = 0;
      secs.forEach((sec, i) => {
        if (sec && sec.getBoundingClientRect().top <= y) cur = i;
      });
      if (window.innerHeight + window.scrollY >= doc.scrollHeight - 4) {
        cur = secs.length - 1;
      }
      links.forEach((a, i) => {
        a.classList.toggle("on", i === cur);
        if (i === cur) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      });
    }
    window.addEventListener("scroll", spy, { passive: true });
    window.addEventListener("resize", spy);
    spy();

    // 3D Phone tilt & interactive biometric demo
    const stage = document.querySelector(".stage");
    const phone = document.getElementById("phone-tilt");
    if (stage && phone && !rm) {
      stage.addEventListener("pointermove", (e) => {
        const r = stage.getBoundingClientRect();
        phone.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 18}deg`);
        phone.style.setProperty("--rx", `${(0.5 - (e.clientY - r.top) / r.height) * 14}deg`);
      });
      stage.addEventListener("pointerleave", () => {
        phone.style.setProperty("--ry", "0deg");
        phone.style.setProperty("--rx", "0deg");
      });
    }

    const bioBtn = document.getElementById("bio-btn");
    const bioStatus = document.getElementById("bio-status");
    bioBtn.addEventListener("click", () => {
      const verified = bioBtn.classList.toggle("verified");
      const msg = verified
        ? "Biometric verified · Auth token ready"
        : "Tap biometric sensor to test";
      bioStatus.textContent = msg;
      announce(msg);
    });
    document.querySelectorAll(".pay button").forEach((btn) => {
      btn.addEventListener("click", () => {
        const msg = `${btn.dataset.action} queued · awaiting biometric`;
        bioStatus.textContent = msg;
        bioBtn.classList.remove("verified");
        announce(msg);
      });
    });

    // Counting stats animation
    const fmt = (target, v) => {
      target.textContent =
        (target.dataset.pre || "") + Math.round(v).toLocaleString("en-US") + (target.dataset.suf || "");
    };
    const count = (target) => {
      const to = +target.dataset.to;
      if (rm) {
        fmt(target, to);
        return;
      }
      const t0 = performance.now();
      (function frame(t) {
        const p = Math.min((t - t0) / 1400, 1);
        fmt(target, to * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(frame);
      })(t0);
    };
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) {
              if (e.target.dataset.to) count(e.target);
              io.unobserve(e.target);
            }
          });
        },
        { threshold: 0.25 }
      );
      document.querySelectorAll("[data-to]").forEach((n) => io.observe(n));
    }

    // Archive hash route (#archive) & #resume shortcut
    const archiveView = document.getElementById("archive");
    const mainEl = document.getElementById("content");
    function route() {
      const h = window.location.hash.slice(1);
      if (h === "resume") {
        window.location.href = "cv.html";
        return;
      }
      const isArchive = h === "archive";
      archiveView.hidden = !isArchive;
      mainEl.hidden = isArchive;
      if (isArchive) {
        window.scrollTo(0, 0);
        document.title = "All Work — Mihretab Melak";
      } else {
        document.title = "Mihretab Melak — Developer · Addis Ababa · Fintech, ERP & Certified Odoo v18/19";
        const target = h && document.getElementById(h);
        if (target) target.scrollIntoView();
      }
    }
    window.addEventListener("hashchange", route);
    route();

    // Theme toggle (Dark Navy <-> Light Cream)
    const themeBtn = document.getElementById("theme-toggle");
    const applyTheme = (mode) => {
      const isLight = mode === "light";
      if (isLight) root.setAttribute("data-theme", "light");
      else root.removeAttribute("data-theme");
      themeBtn.setAttribute("aria-pressed", String(isLight));
      try {
        localStorage.setItem("mmelak_theme_mode", mode);
      } catch {}
    };
    try {
      const saved = localStorage.getItem("mmelak_theme_mode");
      if (saved === "light" || saved === "dark") applyTheme(saved);
    } catch {}
    themeBtn.addEventListener("click", () => {
      applyTheme(root.getAttribute("data-theme") === "light" ? "dark" : "light");
    });

    // Odoo Certificate Modal (native <dialog>)
    const certs = getOdooCerts();
    const certModal = document.getElementById("cert-modal");
    const openCertModal = (cert) => {
      const c = cert || certs[0];
      document.getElementById("cert-modal-kicker").textContent = c.subtitle;
      document.getElementById("cert-modal-title").textContent = c.title;
      document.getElementById("cert-modal-recipient").textContent = c.recipient;
      const xpEl = document.getElementById("cert-modal-xp");
      if (c.xp) {
        xpEl.textContent = `${c.xp} (${c.rank}) · ${c.completedModules}`;
        xpEl.hidden = false;
      } else {
        xpEl.textContent = "";
        xpEl.hidden = true;
      }
      document.getElementById("cert-modal-num").textContent = c.certNumber;
      document.getElementById("cert-modal-date").textContent = c.date;
      document.getElementById("cert-modal-verify").href = c.profileUrl;
      if (typeof certModal.showModal === "function") {
        if (!certModal.open) certModal.showModal();
      } else {
        certModal.setAttribute("open", "");
      }
    };
    const closeCertModal = () => {
      if (typeof certModal.close === "function") certModal.close();
      else certModal.removeAttribute("open");
    };

    document.querySelectorAll("[data-cert-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const match =
          certs.find((c, i) => (c.id || String(i)) === btn.dataset.certId) || certs[0];
        openCertModal(match);
      });
    });
    certModal.addEventListener("click", (e) => {
      if (e.target === certModal) closeCertModal();
    });

    // Command Palette (⌘K) — native <dialog>
    const cmdModal = document.getElementById("cmd-modal");
    const cmdInput = document.getElementById("cmd-input");
    const cmdList = document.getElementById("cmd-list");
    let selIdx = 0;

    const certCommands = certs.flatMap((c, idx) => [
      {
        label: `View ${c.title}`,
        hint: c.certNumber,
        action: () => openCertModal(c),
      },
      {
        label: `Flip ${c.shortTitle || c.title} Card`,
        hint: "3D Card",
        action: () => {
          location.hash = "#certifications";
          const targetFlip = document.getElementById(
            c.id ? `flip-${c.id}` : `odoo-flip-${idx}`
          );
          if (targetFlip) targetFlip.click();
        },
      },
    ]);

    const commands = [
      { label: "Jump to About", hint: "#about", action: () => (location.hash = "#about") },
      { label: "Jump to Experience", hint: "#experience", action: () => (location.hash = "#experience") },
      { label: "Jump to Selected Work", hint: "#work", action: () => (location.hash = "#work") },
      { label: "Jump to Concept Projects", hint: "#concepts", action: () => (location.hash = "#concepts") },
      { label: "Open All Work Archive", hint: "#archive", action: () => (location.hash = "#archive") },
      { label: "Open Printable CV", hint: "cv.html", action: () => (location.href = "cv.html") },
      ...certCommands,
      {
        label: `Copy Email (${data.profile.email})`,
        hint: "Clipboard",
        action: () =>
          copyWithFeedback(
            data.profile.email,
            document.querySelector("#side-contact-line .copy-pill"),
            "copy"
          ),
      },
      {
        label: `Copy Phone (${data.profile.phone})`,
        hint: "Clipboard",
        action: () => copyWithFeedback(data.profile.phone, document.getElementById("cmd-open-btn"), "⌘K"),
      },
      {
        label: "Open Odoo Public Profile",
        hint: "odoo.com",
        action: () => window.open(data.profile.odooProfile, "_blank", "noopener,noreferrer"),
      },
      ...(data.profile.github
        ? [
            {
              label: "Open GitHub Profile",
              hint: "github.com",
              action: () => window.open(data.profile.github, "_blank", "noopener,noreferrer"),
            },
          ]
        : []),
      ...(data.profile.x
        ? [
            {
              label: "Open X Profile",
              hint: "x.com",
              action: () => window.open(data.profile.x, "_blank", "noopener,noreferrer"),
            },
          ]
        : []),
      {
        label: "Open LinkedIn Profile",
        hint: "linkedin.com",
        action: () => window.open(data.profile.linkedin, "_blank", "noopener,noreferrer"),
      },
      {
        label: "Toggle Dark Navy / Light Cream Theme",
        hint: "Theme",
        action: () => themeBtn.click(),
      },
    ];

    function renderCommands() {
      const q = cmdInput.value.trim().toLowerCase();
      const matches = commands.filter(
        (c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q)
      );
      if (selIdx >= matches.length) selIdx = 0;
      cmdList.innerHTML = "";
      matches.forEach((c, idx) => {
        const b = el("button", `cmd-item${idx === selIdx ? " selected" : ""}`);
        b.type = "button";
        b.appendChild(el("span", "", c.label));
        b.appendChild(el("span", "cmd-hint", c.hint));
        b.addEventListener("click", () => {
          closeCmd();
          c.action();
        });
        cmdList.appendChild(b);
      });
      cmdList._matches = matches;
    }

    const openCmd = () => {
      cmdInput.value = "";
      selIdx = 0;
      renderCommands();
      if (typeof cmdModal.showModal === "function") {
        if (!cmdModal.open) cmdModal.showModal();
      } else {
        cmdModal.setAttribute("open", "");
      }
      cmdInput.focus();
    };
    const closeCmd = () => {
      if (typeof cmdModal.close === "function") cmdModal.close();
      else cmdModal.removeAttribute("open");
    };

    document.getElementById("cmd-open-btn").addEventListener("click", openCmd);
    cmdModal.addEventListener("click", (e) => {
      if (e.target === cmdModal) closeCmd();
    });
    cmdInput.addEventListener("input", () => {
      selIdx = 0;
      renderCommands();
    });
    cmdInput.addEventListener("keydown", (e) => {
      const matches = cmdList._matches || [];
      if (e.key === "ArrowDown") {
        e.preventDefault();
        selIdx = (selIdx + 1) % Math.max(matches.length, 1);
        renderCommands();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        selIdx = (selIdx - 1 + Math.max(matches.length, 1)) % Math.max(matches.length, 1);
        renderCommands();
      } else if (e.key === "Enter" && matches[selIdx]) {
        e.preventDefault();
        const chosen = matches[selIdx];
        closeCmd();
        chosen.action();
      }
    });

    document.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        cmdModal.open ? closeCmd() : openCmd();
      }
    });
  }

  hydrateSidebar();
  hydrateHeroAndMarquee();
  hydrateAbout();
  hydrateExperience();
  hydrateSelectedWork();
  hydrateConcepts();
  hydrateCertsAndStack();
  hydrateContactAndArchive();
  setupInteractions();
})();
