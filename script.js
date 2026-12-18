const $ = (id) => document.getElementById(id);
$("year").textContent = new Date().getFullYear();

/* ---------- Game tabs ---------- */
document.querySelectorAll(".tabs button").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tabs button").forEach((t) => t.setAttribute("aria-selected", t === tab));
    document.querySelectorAll(".panel").forEach((p) => (p.hidden = p.id !== tab.dataset.tab));
  });
});

/* ---------- Tic-Tac-Toe ---------- */
const LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
let board, turn, over;

function findWin(b) {
  for (const l of LINES) if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[1]] === b[l[2]]) return l;
  return null;
}
function drawBoard() {
  const win = findWin(board);
  $("ttt-board").innerHTML = "";
  board.forEach((v, i) => {
    const c = document.createElement("button");
    c.className = "cell" + (win && win.includes(i) ? " win" : "");
    c.textContent = v;
    c.dataset.v = v;
    c.setAttribute("aria-label", `Square ${i + 1}${v ? ", " + v : ""}`);
    c.disabled = over || !!v;
    c.onclick = () => play(i);
    $("ttt-board").appendChild(c);
  });
}
function tttReset() {
  board = Array(9).fill("");
  turn = "X";
  over = false;
  $("ttt-status").textContent = "X goes first.";
  drawBoard();
}
function play(i) {
  board[i] = turn;
  const win = findWin(board);
  if (win) { over = true; $("ttt-status").textContent = `${turn} wins!`; }
  else if (board.every(Boolean)) { over = true; $("ttt-status").textContent = "It’s a draw."; }
  else {
    turn = turn === "X" ? "O" : "X";
    $("ttt-status").textContent = `${turn}’s turn.`;
  }
  drawBoard();
  if (!over && turn === "O" && $("ttt-mode").value === "cpu") setTimeout(cpuMove, 350);
}
function cpuMove() {
  const empty = board.map((v, i) => (v ? null : i)).filter((i) => i !== null);
  const tryLine = (p) => empty.find((i) => { const b = [...board]; b[i] = p; return findWin(b); });
  let m = tryLine("O") ?? tryLine("X") ?? (board[4] ? undefined : 4);
  if (m === undefined) m = empty[Math.floor(Math.random() * empty.length)];
  play(m);
}
$("ttt-reset").onclick = tttReset;
$("ttt-mode").onchange = tttReset;
tttReset();

/* ---------- Guess the number ---------- */
let secret, tries;
function guessReset() {
  secret = Math.floor(Math.random() * 100) + 1;
  tries = 0;
  $("guess-input").value = "";
  $("guess-status").textContent = "Type a number and press Guess.";
}
function guessGo() {
  const n = Number($("guess-input").value);
  if (!Number.isInteger(n) || n < 1 || n > 100) {
    $("guess-status").textContent = "Enter a whole number from 1 to 100.";
    return;
  }
  tries++;
  $("guess-status").textContent =
    n === secret ? `Correct! You found it in ${tries} ${tries === 1 ? "try" : "tries"}.`
    : n < secret ? `${n} is too low. Tries: ${tries}`
    : `${n} is too high. Tries: ${tries}`;
}
$("guess-go").onclick = guessGo;
$("guess-input").addEventListener("keydown", (e) => e.key === "Enter" && guessGo());
$("guess-reset").onclick = guessReset;
guessReset();

/* ---------- Memory match ---------- */
const EMOJI = ["🏔️","🦚","🐘","🌼","🪁","🍜","⚽","📚"];
let first = null, lock = false, moves = 0, pairs = 0;
function memReset() {
  const deck = [...EMOJI, ...EMOJI].sort(() => Math.random() - 0.5);
  first = null; lock = false; moves = 0; pairs = 0;
  $("mem-status").textContent = "Moves: 0";
  $("mem-grid").innerHTML = "";
  deck.forEach((e) => {
    const c = document.createElement("button");
    c.className = "card";
    c.dataset.e = e;
    c.setAttribute("aria-label", "Hidden card");
    c.onclick = () => flip(c);
    $("mem-grid").appendChild(c);
  });
}
function flip(c) {
  if (lock || c === first || c.classList.contains("done")) return;
  c.classList.add("up");
  c.textContent = c.dataset.e;
  if (!first) { first = c; return; }
  moves++;
  if (first.dataset.e === c.dataset.e) {
    first.classList.add("done"); c.classList.add("done");
    first = null; pairs++;
    $("mem-status").textContent = pairs === EMOJI.length ? `You won in ${moves} moves!` : `Moves: ${moves}`;
  } else {
    lock = true;
    $("mem-status").textContent = `Moves: ${moves}`;
    setTimeout(() => {
      [first, c].forEach((x) => { x.classList.remove("up"); x.textContent = ""; });
      first = null; lock = false;
    }, 800);
  }
}
$("mem-reset").onclick = memReset;
memReset();

/* ---------- Focus timer ---------- */
let secs = 25 * 60, focus = true, timer = null;
function showClock() {
  $("clock").textContent = `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;
}
function stopClock() { clearInterval(timer); timer = null; $("clock-start").textContent = "Start"; }
$("clock-start").onclick = () => {
  if (timer) return stopClock();
  $("clock-start").textContent = "Pause";
  timer = setInterval(() => {
    secs--;
    if (secs <= 0) {
      focus = !focus;
      secs = (focus ? 25 : 5) * 60;
      $("clock-mode").textContent = focus ? "Focus time" : "Break time. Stretch and drink water.";
    }
    showClock();
  }, 1000);
};
$("clock-reset").onclick = () => {
  stopClock(); focus = true; secs = 25 * 60;
  $("clock-mode").textContent = "Focus time";
  showClock();
};

/* ---------- Percentage calculator ---------- */
$("p-go").onclick = () => {
  const got = Number($("p-got").value), total = Number($("p-total").value);
  if (!total || total <= 0 || got < 0 || got > total) {
    $("p-out").textContent = "Enter marks between 0 and the total.";
    return;
  }
  $("p-out").textContent = `You scored ${((got / total) * 100).toFixed(2)}%.`;
};
