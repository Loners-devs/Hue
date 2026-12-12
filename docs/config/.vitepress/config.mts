import { defineConfig } from "vitepress";

export default defineConfig({
    base: "/Hue/",
    srcDir: "../markdown",
    title: "Hue",
    description: "A reactive UI library for Roblox, written in roblox-ts.",
    cleanUrls: true,
    head: [["link", { rel: "icon", href: "/Hue/favicon.svg" }]],
    themeConfig: {
        logo: "/hue.svg",
        search: { provider: "local" },
        outline: { level: [2, 3], label: "On this page" },
        nav: [
            { text: "Learn", link: "/getting-started" },
            { text: "Examples", link: "/reference/" },
            { text: "API", link: "/api/" },
        ],
        sidebar: {
            "/getting-started": [
                {
                    text: "Learn Hue",
                    items: [
                        { text: "Overview", link: "/" },
                        { text: "Quick start", link: "/getting-started" },
                    ],
                },
                {
                    text: "Concepts",
                    items: [
                        { text: "Reactivity", link: "/reactivity" },
                        { text: "Components and JSX", link: "/building-ui" },
                    ],
                },
            ],
            "/reactivity": [
                {
                    text: "Learn Hue",
                    items: [
                        { text: "Overview", link: "/" },
                        { text: "Quick start", link: "/getting-started" },
                    ],
                },
                {
                    text: "Concepts",
                    items: [
                        { text: "Reactivity", link: "/reactivity" },
                        { text: "Components and JSX", link: "/building-ui" },
                    ],
                },
            ],
            "/building-ui": [
                {
                    text: "Learn Hue",
                    items: [
                        { text: "Overview", link: "/" },
                        { text: "Quick start", link: "/getting-started" },
                    ],
                },
                {
                    text: "Concepts",
                    items: [
                        { text: "Reactivity", link: "/reactivity" },
                        { text: "Components and JSX", link: "/building-ui" },
                    ],
                },
            ],
            "/reference/": [
                {
                    text: "Reactivity",
                    items: [
                        { text: "Overview", link: "/reference/" },
                        { text: "createSignal", link: "/reference/create-signal" },
                        { text: "createMemo", link: "/reference/create-memo" },
                        { text: "createEffect", link: "/reference/create-effect" },
                        { text: "untrack", link: "/reference/untrack" },
                        { text: "root", link: "/reference/root" },
                        { text: "getScope", link: "/reference/get-scope" },
                        { text: "onCleanup", link: "/reference/on-cleanup" },
                        { text: "onSettled", link: "/reference/on-settled" },
                        { text: "runWithOwner", link: "/reference/run-with-owner" },
                        { text: "flush", link: "/reference/flush" },
                    ],
                },
                {
                    text: "Context",
                    items: [
                        { text: "createContext", link: "/reference/create-context" },
                        { text: "useContext", link: "/reference/use-context" },
                    ],
                },
                {
                    text: "Rendering",
                    items: [
                        { text: "create", link: "/reference/create" },
                        { text: "mount", link: "/reference/mount" },
                        { text: "story", link: "/reference/story" },
                    ],
                },
                {
                    text: "JSX",
                    items: [
                        { text: "jsx", link: "/reference/jsx" },
                        { text: "Fragment", link: "/reference/fragment" },
                    ],
                },
            ],
            "/api/": [
                {
                    text: "API",
                    items: [
                        { text: "Overview", link: "/api/" },
                        { text: "Types", link: "/api/types" },
                    ],
                },
                {
                    text: "Reactivity",
                    items: [
                        { text: "createSignal", link: "/api/create-signal" },
                        { text: "createMemo", link: "/api/create-memo" },
                        { text: "createEffect", link: "/api/create-effect" },
                        { text: "untrack", link: "/api/untrack" },
                        { text: "root", link: "/api/root" },
                        { text: "getScope", link: "/api/get-scope" },
                        { text: "onCleanup", link: "/api/on-cleanup" },
                        { text: "onSettled", link: "/api/on-settled" },
                        { text: "runWithOwner", link: "/api/run-with-owner" },
                        { text: "flush", link: "/api/flush" },
                    ],
                },
                {
                    text: "Context",
                    items: [
                        { text: "createContext", link: "/api/create-context" },
                        { text: "useContext", link: "/api/use-context" },
                    ],
                },
                {
                    text: "Rendering",
                    items: [
                        { text: "create", link: "/api/create" },
                        { text: "mount", link: "/api/mount" },
                        { text: "story", link: "/api/story" },
                    ],
                },
                {
                    text: "JSX",
                    items: [
                        { text: "jsx", link: "/api/jsx" },
                        { text: "Fragment", link: "/api/fragment" },
                    ],
                },
                { text: "Luau API (planned)", link: "/api/luau" },
            ],
        },
        socialLinks: [{ icon: "github", link: "https://github.com/Loner1536/Hue" }],
        editLink: {
            pattern: "https://github.com/Loner1536/Hue/edit/main/docs/markdown/:path",
            text: "Edit this page on GitHub",
        },
        footer: {
            message: "Hue is experimental and still evolving.",
            copyright: "Released under the MIT License.",
        },
    },
});
