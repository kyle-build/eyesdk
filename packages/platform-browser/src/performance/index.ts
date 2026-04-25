import fetch from "./fetch.js";
import observerEntries from "./observer-entries.js";
import observeLcp from "./observe-lcp.js";
import observerFcp from "./observer-fcp.js";
import observerLoad from "./observer-load.js";
import observerPaint from "./observer-paint.js";
import xhr from "./xhr.js";

export default function performance(): void {
  fetch();
  observerEntries();
  observeLcp();
  observerFcp();
  observerLoad();
  observerPaint();
  xhr();
}

