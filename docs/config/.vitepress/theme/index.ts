import { h } from "vue";
import DefaultTheme from "vitepress/theme";
import DocsSections from "./DocsSections.vue";
import "./custom.css";

export default {
    extends: DefaultTheme,
    Layout: () => h(DefaultTheme.Layout, null, { "sidebar-nav-before": () => h(DocsSections) }),
};
