import { h } from "vue";
import DefaultTheme from "vitepress/theme";
import "./custom.css";

export default {
    extends: DefaultTheme,
    Layout: () =>
        h(
            DefaultTheme.Layout,
            null,
            {
                "nav-bar-content-after": () =>
                    h("span", { class: "ai-assistance-note" }, "Created with AI assistance"),
            },
        ),
};
