import { STRINGS } from "./strings";
import { applyStaticI18n, loadStrings, mountLangToggle, t } from "./shared/i18n";
import { addStamp, exportMarkdown, loadDay, type DayState } from "./storage";
import "./style.css";

loadStrings(STRINGS);
mountLangToggle();
applyStaticI18n();

const stampBtn = document.getElementById("stamp-btn") as HTMLButtonElement;
const sealsEl = document.getElementById("seals") as HTMLUListElement;
const statCount = document.getElementById("stat-count") as HTMLElement;
const emptyLedger = document.getElementById("empty-ledger") as HTMLElement;
const copyBtn = document.getElementById("copy") as HTMLButtonElement;
const toast = document.getElementById("toast") as HTMLElement;

let state: DayState = loadDay();

stampBtn.addEventListener("click", () => {
  stampBtn.classList.add("pressing");
  window.setTimeout(() => stampBtn.classList.remove("pressing"), 420);
  state = addStamp(state);
  showToast("stamped");
  render();
});

copyBtn.addEventListener("click", async () => {
  const md = exportMarkdown(state, t("statCount"));
  await navigator.clipboard.writeText(md);
  showToast("copied");
});

window.addEventListener("dvl:lang", () => render());

function render() {
  const count = state.stamps.length;
  statCount.textContent = String(count);
  emptyLedger.classList.toggle("hidden", count > 0);
  sealsEl.innerHTML = "";

  const sorted = [...state.stamps].sort((a, b) => b.at - a.at);
  for (const stamp of sorted) {
    const li = document.createElement("li");
    li.className = "seal reveal";
    const time = document.createElement("time");
    time.dateTime = new Date(stamp.at).toISOString();
    time.textContent = new Date(stamp.at).toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
    });
    const mark = document.createElement("span");
    mark.className = "seal-mark";
    mark.setAttribute("aria-hidden", "true");
    li.append(mark, time);
    sealsEl.appendChild(li);
  }
}

function showToast(key: "stamped" | "copied") {
  toast.textContent = t(key);
  toast.classList.remove("hidden");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.add("hidden"), 2200);
}
showToast.timer = 0 as unknown as number;

render();
