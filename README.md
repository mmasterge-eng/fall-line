# Fall Line

An unofficial phone study app for ski instructor certification, based on the 26/27 PSIA-RM Alpine Curriculum Guide. Plain HTML, CSS and JavaScript with no build step.

## Run it locally

```bash
python3 -m http.server 8090
```

Then open http://localhost:8090.

## Check it

```bash
node tests/run-tests.js
```

## Releasing a change

Update the version in `js/logic.js`, `sw.js` and `CHANGELOG.md`, or phones keep the old cached files. The tests fail if these don't match. If you add a file, add it to `FILES` in `sw.js`.

## Editing content

Content lives in `content/`. Always add new items at the **end** of a list, because item IDs come from their position and saved progress is tied to those IDs.

Sources: `"p24"` is a page in the guide. `"v:Name"` marks general PSIA knowledge that should be checked against that document.
