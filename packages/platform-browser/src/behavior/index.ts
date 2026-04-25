import onClick from "./on-click.js";
import pageChange from "./page-change.js";
import pv from "./pv.js";

export default function behavior(): void {
  onClick();
  pageChange();
  pv();
}

