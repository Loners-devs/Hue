/** @jsx HueRuntime.jsx */
import { createContext } from "../index";
import jsx, { Fragment } from "../renderer/jsx";
const HueRuntime = { jsx, Fragment };
const Context = createContext("default");
export function contextJsxChild() {
    return <Context value="provided"><frame /></Context>;
}
