const editors = document.querySelectorAll(".code-editor");
const tabButtons = document.querySelectorAll(".tab-btn");
const newTabBtn = document.getElementById("newTab");
const runButton = document.getElementById("runBtn");
const output = document.getElementById("output");
const consoleTitle = document.querySelector("h2"); // grabs the <h2> SLAY Language Console

let isAdmin = false;
let currentUser = "guest";
let currentTab = 0;
let slayerModActive = false;

// ---------------- HELPERS ----------------
function randomOTP(len = 5) {
  const c = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  return Array.from({ length: len }, () =>
    c[Math.floor(Math.random() * c.length)]
  ).join("");
}
function sleep(ms) { return new Promise(res => setTimeout(res, ms)); }
function noPermission() {
  output.textContent = `❌ NO PERMISSION\nERROR OTP: ${randomOTP()}`;
}
function clearVisuals() {
  stopRainbow(); stopGlitch();
  document.body.classList.remove(
    "neon","matrix","invert","rainbow","glitch","shake"
  );
  document.body.style.background = "";
  document.body.style.filter = "";
  document.body.style.transform = "";
}
function showAllCommands() {
  output.textContent =
`📜 AVAILABLE / COMMANDS

/login user slayer369
/logout
/whoami
/version
/allaa

/bc "color"
/bc "rainbow"
/bc "stop"

/neon
/matrix
/invert
/rainbow
/glitch on
/glitch off
/shake

/overload
/void
/rand min max
/666
/slayermod
/slayermod off`;
}
function startRainbow() { if (!isAdmin) return noPermission(); stopRainbow(); document.body.classList.add("rainbow"); }
function stopRainbow() { document.body.classList.remove("rainbow"); }
function startGlitch() { if (!isAdmin) return noPermission(); document.body.classList.add("glitch"); }
function stopGlitch() { document.body.classList.remove("glitch"); document.body.style.transform = ""; document.body.style.filter = ""; }

// ---------------- TAB SYSTEM ----------------
tabButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    currentTab = Number(btn.dataset.tab) - 1;
    editors.forEach(e => e.classList.add("hidden"));
    editors[currentTab].classList.remove("hidden");
    tabButtons.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
  });
});
newTabBtn.addEventListener("click", () => {
  for (let i = 1; i < editors.length; i++) {
    if (editors[i].classList.contains("hidden")) {
      editors[i].classList.remove("hidden");
      tabButtons[i].classList.remove("hidden");
      tabButtons[i].click();
      break;
    }
  }
});

// ---------------- AUTO INDENT ----------------
const blockStarters = ["if","ifnot","loop"];
editors.forEach(editor => {
  editor.addEventListener("keydown", e => {
    if (e.key === "Enter") {
      e.preventDefault();
      const s = editor.selectionStart;
      const before = editor.value.slice(0, s);
      const after = editor.value.slice(s);
      const line = before.split("\n").pop();
      let indent = (line.match(/^ */) || [""])[0];
      if (blockStarters.includes(line.trim().split(" ")[0])) indent += "   ";
      editor.value = before + "\n" + indent + after;
      editor.selectionStart = editor.selectionEnd = s + 1 + indent.length;
    }
  });
});

// ---------------- SLAY INTERPRETER ----------------
async function runSlay() {
  output.textContent = "";
  const lines = editors[currentTab].value.split("\n");
  const vars = {};
  const getVal = v => !isNaN(v) ? Number(v) : vars[v] ?? 0;
  let pc = 0;

  while (pc < lines.length) {
    let line = lines[pc++].trim();
    if (!line) continue;
    let p = line.split(" ");
    let cmd = p[0];

    // ---------------- LOOP HANDLER ----------------
    if (cmd === "loop") {
      const count = getVal(p[1]);
      const loopCommands = [];
      let loopDepth = 1;

      while (pc < lines.length) {
        let loopLine = lines[pc++].trim();
        if (!loopLine) continue;

        const loopCmd = loopLine.split(" ")[0];
        if (loopCmd === "loop") loopDepth++;
        if (loopCmd === "endloop") {
          loopDepth--;
          if (loopDepth === 0) break;
        }

        if (loopDepth > 0) loopCommands.push(loopLine);
      }

      for (let i = 0; i < count; i++) {
        const innerScript = loopCommands.join("\n");
        const innerEditor = { value: innerScript };
        const innerLines = innerEditor.value.split("\n");
        let innerPc = 0;

        while (innerPc < innerLines.length) {
          let innerLine = innerLines[innerPc++].trim();
          if (!innerLine) continue;
          let innerP = innerLine.split(" ");
          let innerCmd = innerP[0];

          if (innerCmd === "wait") { await sleep(getVal(innerP[1])); continue; }
          if (innerCmd === "say") { 
            let text = innerP.slice(1).join(" "); 
            text = text.replace(/\{(\w+)\}/g, (_, v) => vars[v] ?? 0);
            output.textContent += text + "\n"; 
            continue;
          }
          if (innerCmd === "set") vars[innerP[1]] = getVal(innerP[2]);
          else if (innerCmd === "add") output.textContent += getVal(innerP[1]) + getVal(innerP[2]) + "\n";
          else if (innerCmd === "sub") output.textContent += getVal(innerP[1]) - getVal(innerP[2]) + "\n";
          else if (innerCmd === "mul") output.textContent += getVal(innerP[1]) * getVal(innerP[2]) + "\n";
          else if (innerCmd === "div") output.textContent += getVal(innerP[1]) / getVal(innerP[2]) + "\n";
        }
      }
      continue;
    }

    // ---------------- SLAYER MOD ----------------
    if (cmd === "/slayermod") {
      slayerModActive = true;

      // EVERYTHING RED
      output.style.color = "red";
      output.style.backgroundColor = "black";
      output.style.border = "2px solid red";

      editors.forEach(ed => {
        ed.style.color = "red";
        ed.style.borderColor = "red";
        ed.style.backgroundColor = "black";
      });

      runButton.style.backgroundColor = "red";
      runButton.style.color = "white";
      runButton.style.border = "2px solid red";

      tabButtons.forEach(tb => {
        tb.style.backgroundColor = "red";
        tb.style.color = "white";
        tb.style.border = "1px solid red";
      });

      newTabBtn.style.backgroundColor = "red";
      newTabBtn.style.color = "white";
      newTabBtn.style.border = "1px solid red";

      if(consoleTitle) consoleTitle.style.color = "red";

      output.textContent += "🔥 SLAYER MOD ACTIVATED 🔥\n";
      continue;
    }

    if (cmd === "/slayermod" && p[1]==="off") {
      slayerModActive = false;

      output.style.color = "";
      output.style.backgroundColor = "";
      output.style.border = "";

      editors.forEach(ed => {
        ed.style.color = "";
        ed.style.borderColor = "";
        ed.style.backgroundColor = "";
      });

      runButton.style.backgroundColor = "";
      runButton.style.color = "";
      runButton.style.border = "";

      tabButtons.forEach(tb => {
        tb.style.backgroundColor = "";
        tb.style.color = "";
        tb.style.border = "";
      });

      newTabBtn.style.backgroundColor = "";
      newTabBtn.style.color = "";
      newTabBtn.style.border = "";

      if(consoleTitle) consoleTitle.style.color = "";

      output.textContent += "🛑 SLAYER MOD DEACTIVATED 🛑\n";
      continue;
    }

    // ---------------- EXISTING COMMANDS ----------------
    if (cmd === "/login") { if (p[1] === "user" && p[2] === "slayer369") { isAdmin = true; currentUser = "slayer"; output.textContent += "🔐 LOGIN SUCCESS\n"; } else noPermission(); continue; }
    if (cmd === "/logout") { isAdmin = false; currentUser = "guest"; clearVisuals(); output.textContent += "👋 LOGGED OUT\n"; continue; }
    if (cmd.startsWith("/") && !isAdmin) { noPermission(); continue; }
    if (cmd === "/whoami") { output.textContent += `👤 USER: ${currentUser}\n`; continue; }
    if (cmd === "/version") { output.textContent += "🗡️ Slay Language v3.0.0\n"; continue; }
    if (cmd === "/allaa") { showAllCommands(); continue; }

    if (cmd === "/bc") {
      const m = line.match(/"(.+?)"/);
      if (!m) { output.textContent += '❌ Usage: /bc "color"\n'; continue; }
      const c = m[1].toLowerCase();
      if (c.includes("red")) { noPermission(); continue; }
      if (c === "rainbow") { startRainbow(); output.textContent += "🌈 RAINBOW ON\n"; continue; }
      if (c === "stop") { clearVisuals(); output.textContent += "🛑 BACKGROUND RESET\n"; continue; }
      clearVisuals();
      document.body.style.background = m[1];
      output.textContent += `🎨 BACKGROUND ${m[1]}\n`;
      continue;
    }

    if (cmd === "/neon") { clearVisuals(); document.body.classList.add("neon"); output.textContent += "💡 NEON MODE\n"; continue; }
    if (cmd === "/matrix") { clearVisuals(); document.body.classList.add("matrix"); output.textContent += "💻 MATRIX MODE\n"; continue; }
    if (cmd === "/invert") { document.body.classList.toggle("invert"); output.textContent += "🔁 INVERT TOGGLED\n"; continue; }
    if (cmd === "/glitch") { p[1] === "on" ? startGlitch() : stopGlitch(); output.textContent += `⚡ GLITCH ${p[1]}\n`; continue; }
    if (cmd === "/shake") { document.body.classList.remove("shake"); void document.body.offsetWidth; document.body.classList.add("shake"); setTimeout(() => document.body.classList.remove("shake"), 400); output.textContent += "📳 SHAKE EXECUTED\n"; continue; }
    if (cmd === "/666") { clearVisuals(); document.body.classList.add("glitch","rainbow","invert"); output.textContent += "😈 DEVIL MODE ACTIVATED 😈\n"; continue; }
    if (cmd === "/overload") { startGlitch(); document.body.style.background = "white"; setTimeout(() => clearVisuals(), 1000); output.textContent += "💥 OVERLOAD EXECUTED\n"; continue; }
    if (cmd === "/void") { clearVisuals(); document.body.style.background = "black"; output.textContent += "☠️ YOU SHOULD NOT BE HERE\n"; setTimeout(() => clearVisuals(), 3000); continue; }
    if (cmd === "/rand") { const min = Number(p[1]); const max = Number(p[2]); output.textContent += "🎲 RANDOM: " + (Math.floor(Math.random() * (max - min + 1)) + min) + "\n"; continue; }

    if (cmd === "wait") { await sleep(getVal(p[1])); continue; }
    if (cmd === "say") { let text = p.slice(1).join(" "); text = text.replace(/\{(\w+)\}/g, (_, v) => vars[v] ?? 0); output.textContent += text + "\n"; continue; }

    if (cmd === "set") vars[p[1]] = getVal(p[2]);
    else if (cmd === "add") output.textContent += getVal(p[1]) + getVal(p[2]) + "\n";
    else if (cmd === "sub") output.textContent += getVal(p[1]) - getVal(p[2]) + "\n";
    else if (cmd === "mul") output.textContent += getVal(p[1]) * getVal(p[2]) + "\n";
    else if (cmd === "div") output.textContent += getVal(p[1]) / getVal(p[2]) + "\n";
  }
}

runButton.onclick = runSlay;
