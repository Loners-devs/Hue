import { h } from "vue";
import { useData } from "vitepress";
import DefaultTheme from "vitepress/theme";
import "./custom.css";

export default {
    extends: DefaultTheme,
    Layout: () => {
        const { page } = useData();

        return h(
            DefaultTheme.Layout,
            null,
            page.value.relativePath === "index.md"
                ? {
                      "nav-bar-content-after": () =>
                          h("span", { class: "ai-assistance-note" }, "Created with AI assistance"),
                  }
                : undefined,
        );
    },
};
