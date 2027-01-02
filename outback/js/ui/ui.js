// Outback: lettering and paper. A page is a list of blocks: it’s measured first, wrapped to the space there is, and the paper is cut to fit it. What won’t fit goes on to a next page, so nothing can hang out of its box; ui.log keeps a list for the tests to check.
P.makeUI = () => P.build('ui', ['letters', 'timberKeys', 'pages', 'feel'], {}).ui;
