// Internal
import * as API from "./api";

// Render
import jsx, { Fragment } from "./renderer/jsx";

export * from "./api";
export { default as Repeat } from "./components/repeat";

const runtime = { ...API, jsx, Fragment };
const Hue: typeof API = runtime;

export default Hue;
