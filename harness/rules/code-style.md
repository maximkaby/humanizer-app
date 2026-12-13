# Code style

For all code in the repo: app, server and packages.

- Full names for variables and parameters, callback parameters included, never abbreviations:
  `response`, `sentence`, `error`, not `res`, `s`, `e`.
- Type names are PascalCase: `DetectionResult`, `RewriteInput`.
- A long condition: first a named const, then a short `if`.
- Arrays only through methods (`map`, `filter`, `some`, `find`, `reduce`, `flatMap`, `Array.from`, `Promise.all`),
  never `for` / `for...of` / `while`.
- No helper functions declared inside functions; helpers go to module level. Short inline callbacks to array methods and library options are fine.
- Keep code compact: no extra helpers or blocks just for the sake of it.
- Comments, commit messages and PRs are in English. Comments are one line; two lines only in a critical case.
