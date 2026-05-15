s.i = [...document.querySelectorAll(".si")], L = "toLocaleLowerCase";
s.oninput = (_) => {
	s.q = s.value[L]().split(/\s+/);
	s.i.map((searchItem) =>
		searchItem.hidden = s.q.some((query) =>
			!(searchItem.t ??= searchItem.innerText[L]()).includes(query)
		)
	);
};
