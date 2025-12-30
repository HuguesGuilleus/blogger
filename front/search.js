s.i = [...document.querySelectorAll(".si")];
s.oninput = () => {
	const queries = s.value.toLocaleLowerCase().split(/\s+/);
	s.i.map((searchItem) => {
		searchItem.t ??= searchItem.innerText.toLocaleLowerCase();
		searchItem.hidden = queries.some((query) => !searchItem.t.includes(query));
	});
};
