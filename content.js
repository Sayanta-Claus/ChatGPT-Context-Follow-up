let ui, curText = "", obs, ancFrame, sTarget, sPos;
let isDraggingUI = false, mouseDownInsideUI = false, startX, startY, initLeft, initTop;

document.addEventListener("wheel", () => cancelAnimationFrame(ancFrame), { passive: true });
document.addEventListener("touchstart", () => cancelAnimationFrame(ancFrame), { passive: true });

document.addEventListener("mousedown", e => {
  if (ui && ui.contains(e.target)) {
    mouseDownInsideUI = true;
    let isMinimized = ui.classList.contains("ce-minimized");
    if (!isMinimized && e.target.closest('#ce-header') && e.target.id !== 'ce-close') {
      isDraggingUI = true;
      startX = e.clientX;
      startY = e.clientY;
      initLeft = parseFloat(ui.style.left) || 0;
      initTop = parseFloat(ui.style.top) || 0;
      document.body.style.userSelect = "none";
      e.preventDefault();
    }
  } else {
    mouseDownInsideUI = false;
  }
}, true);

document.addEventListener("mousemove", e => {
  if (!isDraggingUI || !ui) return;
  e.preventDefault();
  ui.style.left = `${initLeft + e.clientX - startX}px`;
  ui.style.top = `${initTop + e.clientY - startY}px`;
}, true);

document.addEventListener("mouseup", e => {
  let wasMouseDownInside = mouseDownInsideUI;
  mouseDownInsideUI = false;
  if (isDraggingUI) { isDraggingUI = false; document.body.style.userSelect = ""; return; }
  let s = window.getSelection(), t = s.toString().trim();

  if (wasMouseDownInside || (ui && ui.contains(e.target))) {
    if (ui && ui.classList.contains("ce-minimized")) {
      ui.classList.remove("ce-minimized");
    }
    return;
  }

  if (t.length) {
    curText = t;
    if (!ui) {
      ui = document.createElement("div");
      ui.id = "ce-ui";
      
      const head = document.createElement("div"); head.id = "ce-header";
      const titleSpan = document.createElement("span"); titleSpan.id = "ce-title"; titleSpan.textContent = "✨ Follow-up";
      const cls = document.createElement("button"); cls.id = "ce-close"; cls.textContent = "✕";
      head.appendChild(titleSpan); head.appendChild(cls);
      
      const bdy = document.createElement("div"); bdy.id = "ce-body";
      const inp = document.createElement("textarea"); inp.id = "ce-in"; inp.placeholder = "Ask a follow-up...";
      
      const snd = document.createElement("button"); snd.id = "ce-send";
      const snds = document.createElement("span"); snds.textContent = "Send";
      snd.appendChild(snds);
      const svg = document.createElementNS("http://www.w3.org/2000/svg","svg");
      svg.setAttribute("width","14"); svg.setAttribute("height","14"); svg.setAttribute("viewBox","0 0 24 24");
      svg.setAttribute("fill","none"); svg.setAttribute("stroke","currentColor"); svg.setAttribute("stroke-width","2");
      const path = document.createElementNS("http://www.w3.org/2000/svg","path");
      path.setAttribute("d","M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z");
      svg.appendChild(path); snd.appendChild(svg);
      
      const outw = document.createElement("div"); outw.id = "ce-outWrapper";
      const out = document.createElement("div"); out.id = "ce-out";
      outw.appendChild(out); bdy.append(inp, snd, outw);
      ui.append(head, bdy);
      
      document.body.appendChild(ui);
      document.getElementById("ce-close").onclick = hide;
      document.getElementById("ce-send").onclick = send;
    }

    let rect = s.getRangeAt(0).getBoundingClientRect();
    let computedWidth = 400; // estimated width
    let leftPos = rect.right + 20;

    // Flip to left side if too close to right edge
    if (leftPos + computedWidth > window.innerWidth) {
      leftPos = Math.max(10, rect.left - computedWidth - 20);
    }

    ui.style.display = "flex";
    ui.style.left = `${leftPos + window.scrollX}px`;
    ui.style.top = `${rect.top + window.scrollY}px`;
    ui.classList.remove("ce-minimized");
    document.getElementById("ce-out").textContent = "";
    document.getElementById("ce-in").value = "";
  } else if (ui && ui.style.display === "flex") {
    // Clicked outside, no new text highlighted -> Minimize into tray!
    ui.classList.add("ce-minimized");
    cancelAnimationFrame(ancFrame);
  }
}, true);

function hide() {
  if (ui) ui.style.display = "none";
  if (obs) obs.disconnect();
  cancelAnimationFrame(ancFrame);
}

function send() {
  try {
    let inpEl = document.getElementById("ce-in");
    let outEl = document.getElementById("ce-out");
    if (!inpEl || !outEl) return;
    
    let i = inpEl.value; if (!i) return;
    let p = `Regarding: "${curText}"\n\n${i}`, box = document.querySelector("#prompt-textarea");
    if (!box) return;

    box.focus();
    document.execCommand('insertText', !1, p);
    if (!box.textContent.trim()) {
      box.value = p;
      box.textContent = p;
      box.dispatchEvent(new Event("input", { bubbles: !0 }));
    }

    inpEl.value = "";
    outEl.textContent = "";
    let waitP = document.createElement("p");
    waitP.textContent = "Waiting for response...";
    waitP.style.cssText = "color:#a1a1aa;font-style:italic;";
    outEl.appendChild(waitP);

    setTimeout(() => {
      try {
        let btn = document.querySelector('button[data-testid="send-button"]');
        if (!btn) return;
        btn.click();
        
        let mainEl = document.querySelector("main");
        sTarget = mainEl?.parentElement || document.documentElement;
        sPos = sTarget.scrollTop;
        let k = () => {
          if (ui.style.display === "flex" && !ui.classList.contains("ce-minimized")) {
            if (sTarget.scrollTop !== sPos) sTarget.scrollTop = sPos;
            ancFrame = requestAnimationFrame(k);
          }
        };
        ancFrame = requestAnimationFrame(k);
        obs = new MutationObserver((muts) => {
          let own = true;
          for (let m of muts) if (!ui.contains(m.target)) { own = false; break; }
          if (own) return;
          let m = document.querySelectorAll('[data-message-author-role="assistant"] .markdown');
          let targetOut = document.getElementById("ce-out");
          if (m.length && targetOut) {
            targetOut.replaceChildren(m[m.length - 1].cloneNode(true));
          }
        });
        obs.observe(mainEl || document.body, { childList: !0, subtree: !0, characterData: !0 });
      } catch (err) {}
    }, 100);
  } catch (err) {}
}
