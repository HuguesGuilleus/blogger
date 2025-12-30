import type { HTML } from "../html.ts";

import front from "./front.json" with { type: "json" };

export const STYLE: HTML = {
	h: "<style>" + front.STYLE + "</style>",
};

export const JS_TOC: HTML = {
	h: "<script>" + front.JS_TOC + "</script>",
};

export const JS_SEARCH: HTML = {
	h: "<script>" + front.JS_SEARCH + "</script>",
};
