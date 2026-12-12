import stylistic from "@stylistic/eslint-plugin";
import tsParser from "@typescript-eslint/parser";

export default [
    { ignores: ["**/out/**", "**/out-tests/**"] },
    {
        files: ["**/*.tsx"],
        languageOptions: { parser: tsParser },
        plugins: { "@stylistic": stylistic },
        rules: {
            "@stylistic/jsx-first-prop-new-line": ["error", "always"],
            "@stylistic/jsx-max-props-per-line": ["error", { when: "always" }],
            "@stylistic/jsx-closing-bracket-location": ["error", "line-aligned"],
            "@stylistic/jsx-closing-tag-location": ["error", "line-aligned"],
            "@stylistic/jsx-indent-props": ["error", 4],
        },
    },
];
