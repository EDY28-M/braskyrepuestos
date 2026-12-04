export default {
  "content": [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}"
  ],
  "darkMode": "class",
  "theme": {
    "extend": {
      "colors": {
        "primary": "rgb(var(--ui-primary, 8 115 206) / <alpha-value>)",
        "primary-dark": "rgb(var(--ui-primary-dark, 10 101 173) / <alpha-value>)",
        "accent": "rgb(var(--ui-accent, 226 37 48) / <alpha-value>)",
        "accent-hover": "rgb(var(--ui-accent-hover, 200 31 44) / <alpha-value>)",
        "surface": "rgb(var(--ui-surface, 24 27 33) / <alpha-value>)",
        "surface-alt": "rgb(var(--ui-surface-alt, 17 21 27) / <alpha-value>)",
        "text-main": "rgb(var(--ui-text-main, 245 247 250) / <alpha-value>)",
        "text-muted": "rgb(var(--ui-text-muted, 160 168 181) / <alpha-value>)",
        "border-light": "rgb(var(--ui-border-light, 42 47 56) / <alpha-value>)",
        "gray": {
          "50": "rgb(var(--ui-gray-50, 20 24 31) / <alpha-value>)",
          "100": "rgb(var(--ui-gray-100, 32 37 46) / <alpha-value>)",
          "200": "rgb(var(--ui-gray-200, 42 47 56) / <alpha-value>)",
          "300": "rgb(var(--ui-gray-300, 57 66 79) / <alpha-value>)",
          "400": "rgb(var(--ui-gray-400, 146 156 170) / <alpha-value>)",
          "500": "rgb(var(--ui-gray-500, 160 168 181) / <alpha-value>)",
          "600": "rgb(var(--ui-gray-600, 181 190 203) / <alpha-value>)",
          "700": "rgb(var(--ui-gray-700, 200 208 220) / <alpha-value>)",
          "800": "rgb(var(--ui-gray-800, 225 230 237) / <alpha-value>)",
          "900": "rgb(var(--ui-gray-900, 245 247 250) / <alpha-value>)",
          "950": "#fff"
        },
        "slate": {
          "50": "rgb(var(--ui-slate-50, 20 24 31) / <alpha-value>)",
          "100": "rgb(var(--ui-slate-100, 32 37 46) / <alpha-value>)",
          "200": "rgb(var(--ui-slate-200, 42 47 56) / <alpha-value>)",
          "300": "rgb(var(--ui-slate-300, 57 66 79) / <alpha-value>)",
          "400": "rgb(var(--ui-slate-400, 146 156 170) / <alpha-value>)",
          "500": "rgb(var(--ui-slate-500, 160 168 181) / <alpha-value>)",
          "600": "rgb(var(--ui-slate-600, 181 190 203) / <alpha-value>)",
          "700": "rgb(var(--ui-slate-700, 200 208 220) / <alpha-value>)",
          "800": "rgb(var(--ui-slate-800, 225 230 237) / <alpha-value>)",
          "900": "rgb(var(--ui-slate-900, 245 247 250) / <alpha-value>)",
          "950": "#fff"
        },
        "blue": {
          "50": "rgb(var(--ui-blue-50, 16 38 61) / <alpha-value>)",
          "100": "rgb(var(--ui-blue-100, 21 55 82) / <alpha-value>)",
          "200": "rgb(var(--ui-blue-200, 36 81 111) / <alpha-value>)",
          "300": "rgb(var(--ui-blue-300, 137 195 247) / <alpha-value>)",
          "400": "rgb(var(--ui-blue-400, 105 181 250) / <alpha-value>)",
          "500": "rgb(var(--ui-blue-500, 41 153 243) / <alpha-value>)",
          "600": "rgb(var(--ui-blue-600, 8 115 206) / <alpha-value>)",
          "700": "rgb(var(--ui-blue-700, 108 185 253) / <alpha-value>)",
          "800": "rgb(var(--ui-blue-800, 155 208 255) / <alpha-value>)",
          "900": "rgb(var(--ui-blue-900, 200 228 255) / <alpha-value>)"
        },
        "green": {
          "50": "rgb(var(--ui-green-50, 16 44 36) / <alpha-value>)",
          "100": "rgb(var(--ui-green-100, 25 67 52) / <alpha-value>)",
          "200": "rgb(var(--ui-green-200, 40 96 75) / <alpha-value>)",
          "300": "rgb(var(--ui-green-300, 115 208 172) / <alpha-value>)",
          "400": "rgb(var(--ui-green-400, 98 200 161) / <alpha-value>)",
          "500": "rgb(var(--ui-green-500, 73 182 142) / <alpha-value>)",
          "600": "rgb(var(--ui-green-600, 113 212 178) / <alpha-value>)",
          "700": "rgb(var(--ui-green-700, 142 219 188) / <alpha-value>)",
          "800": "rgb(var(--ui-green-800, 176 234 212) / <alpha-value>)"
        },
        "red": {
          "50": "rgb(var(--ui-red-50, 52 28 35) / <alpha-value>)",
          "100": "rgb(var(--ui-red-100, 76 36 46) / <alpha-value>)",
          "200": "rgb(var(--ui-red-200, 107 52 65) / <alpha-value>)",
          "300": "rgb(var(--ui-red-300, 246 163 176) / <alpha-value>)",
          "400": "rgb(var(--ui-red-400, 242 139 156) / <alpha-value>)",
          "500": "rgb(var(--ui-red-500, 234 109 128) / <alpha-value>)",
          "600": "rgb(var(--ui-red-600, 226 37 48) / <alpha-value>)",
          "700": "rgb(var(--ui-red-700, 255 172 182) / <alpha-value>)",
          "800": "rgb(var(--ui-red-800, 255 208 214) / <alpha-value>)"
        },
        "yellow": {
          "50": "rgb(var(--ui-yellow-50, 50 43 28) / <alpha-value>)",
          "100": "rgb(var(--ui-yellow-100, 76 59 33) / <alpha-value>)",
          "200": "rgb(var(--ui-yellow-200, 119 90 44) / <alpha-value>)",
          "500": "rgb(var(--ui-yellow-500, 199 152 66) / <alpha-value>)",
          "600": "rgb(var(--ui-yellow-600, 217 180 107) / <alpha-value>)",
          "700": "rgb(var(--ui-yellow-700, 232 200 141) / <alpha-value>)"
        },
        "orange": {
          "50": "rgb(var(--ui-orange-50, 50 36 25) / <alpha-value>)",
          "100": "rgb(var(--ui-orange-100, 84 59 33) / <alpha-value>)",
          "500": "rgb(var(--ui-orange-500, 230 161 91) / <alpha-value>)",
          "600": "rgb(var(--ui-orange-600, 237 177 111) / <alpha-value>)",
          "700": "rgb(var(--ui-orange-700, 240 196 147) / <alpha-value>)"
        },
        "secondary": "rgb(var(--ui-secondary, 0 32 96) / <alpha-value>)",
        "background-light": "rgb(var(--ui-background-light, 243 244 246) / <alpha-value>)",
        "background-dark": "rgb(var(--ui-background-dark, 17 24 39) / <alpha-value>)",
        "matte-dark": "rgb(var(--ui-matte-dark, 26 26 26) / <alpha-value>)",
        "industrial-gray": "rgb(var(--ui-industrial-gray, 229 231 235) / <alpha-value>)"
      },
      "fontFamily": {
        "display": [
          "Oswald",
          "sans-serif"
        ],
        "sans": [
          "Geist",
          "Inter",
          "sans-serif"
        ],
        "mono": [
          "JetBrains Mono",
          "monospace"
        ],
        "body": [
          "Roboto",
          "sans-serif"
        ]
      },
      "boxShadow": {
        "sharp": "0 10px 30px -5px rgba(0, 0, 0, 0.5)"
      },
      "borderRadius": {
        "none": "0px"
      },
      "backgroundImage": {
        "grid-pattern": "url(\"data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 0h40v40H0V0zm1 1h38v38H1V1z' fill='%239CA3AF' fill-opacity='0.1' fill-rule='evenodd'/%3E%3C/svg%3E\")"
      }
    }
  },
  "plugins": []
};
