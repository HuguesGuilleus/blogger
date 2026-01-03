import { assertEquals, assertRejects } from "@std/assert";
import ProcessJSON from "./ProcessPageJSON.ts";
import { html } from "../html.ts";

Deno.test("ProcessPageJSON", async (test) => {
	await test.step("array", async () => {
		assertEquals(
			await ProcessJSON.renderElement(["/h"], {
				"h": (opt, content) => html("h1", opt, content),
			}),
			{ h: `<h1></h1>` },
		);
		assertEquals(
			await ProcessJSON.renderElement(["/h", "b"], {
				"h": (opt, content) => html("h1", opt, content),
			}),
			{ h: `<h1>b</h1>` },
		);
		assertRejects(() => ProcessJSON.renderElement(["/h", "b"], {}));
		assertEquals(
			await ProcessJSON.renderElement(["\\a&", "b"], {}),
			{ h: `a&amp;b` },
		);
		assertEquals(
			await ProcessJSON.renderElement(["a.c", "b"], {}),
			{ h: `<a class=c>b</a>` },
		);
		assertEquals(
			await ProcessJSON.renderElement(["<a.c", "b"], {}),
			{ h: `<a class=c>b</a>` },
		);
		assertRejects(() => ProcessJSON.renderElement(["script"], {}));
	});

	await test.step("string", async () => {
		assertEquals(
			await ProcessJSON.renderElement("/h", {
				"h": (content) => html("h1", content),
			}),
			{ h: `<h1></h1>` },
		);
		assertEquals(
			await ProcessJSON.renderElement("/h Title", {
				"h": (content) => html("h1", content),
			}),
			{ h: `<h1>Title</h1>` },
		);
		assertRejects(() => ProcessJSON.renderElement("/h Title", {}));

		assertEquals(
			await ProcessJSON.renderElement("<a.b.c  Hello World!", {}),
			{ h: `<a class="b c"> Hello World!</a>` },
		);
		assertRejects(() => ProcessJSON.renderElement("<script Yolo", {}));

		assertEquals(await ProcessJSON.renderElement("\\a&", {}), { h: `a&amp;` });
		assertEquals(await ProcessJSON.renderElement("a&", {}), { h: `a&amp;` });
	});
});
