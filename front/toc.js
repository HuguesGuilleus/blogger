const INNERTEXT = "innerText",
	tocItems = [], // []->[tocItem, [correspondingElements...]]
	tocItemsPush = (
		header,
		level,
		array,
		tocItem = document.createElement("a"),
	) => {
		tocItem.className = "toci toci" + level;
		tocItem.href = "#" + (header.id ||= header[INNERTEXT]);
		tocItem[INNERTEXT] = header[INNERTEXT];
		toc.append(tocItem);
		tocItems.push([tocItem, array]);
	},
	visibleElement = new Map(),
	observer = new IntersectionObserver((entries) =>
		entries.map((entry) =>
			visibleElement.set(entry.target, entry.isIntersecting)
		) |
		tocItems.map(([tocItem, elements]) => {
			tocItem.dataset.w = elements.some((element) =>
				visibleElement.get(element)
			);
		})
	);

let currentTocElement1 = [],
	currentTocElement2 = [],
	currentTocElement3 = [],
	tagName;

document.querySelectorAll("*").forEach((element) => {
	tagName = element.tagName;
	if (tagName == "H1") {
		tocItemsPush(element, 1, currentTocElement1 = []);
		currentTocElement2 = [];
		currentTocElement3 = [];
	} else if (tagName == "H2") {
		tocItemsPush(element, 2, currentTocElement2 = []);
		currentTocElement3 = [];
	} else if (tagName == "H3") {
		tocItemsPush(element, 3, currentTocElement3 = []);
	}
	currentTocElement1.push(element);
	currentTocElement2.push(element);
	currentTocElement3.push(element);
	observer.observe(element);
});
