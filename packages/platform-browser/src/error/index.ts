import { jsLoadError } from "./js-error.js";
import { promiseError } from "./promise-error.js";
import { resourceLoadError } from "./resource-error.js";

export default function error(): void {
  resourceLoadError();
  jsLoadError();
  promiseError();
}

