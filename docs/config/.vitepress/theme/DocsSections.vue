<script setup lang="ts">
import { useData, useRoute, withBase } from "vitepress";
import { computed } from "vue";

const sections = [
    { label: "Learn", href: "/getting-started" },
    { label: "Examples", href: "/reference/", prefix: "/reference/" },
    { label: "API", href: "/api/", prefix: "/api/" },
];

const route = useRoute();
const { site } = useData();
const path = computed(() => "/" + route.path.slice(site.value.base.length));
const current = computed(() => sections.find((section) => section.prefix && path.value.startsWith(section.prefix)) ?? sections[0]);
</script>

<template>
    <div class="hue-doc-sections" role="group" aria-label="Documentation sections">
        <a
            v-for="section in sections"
            :key="section.href"
            :href="withBase(section.href)"
            :class="{ 'is-current': current === section }"
            :aria-current="current === section ? 'true' : undefined"
        >{{ section.label }}</a>
    </div>
</template>
