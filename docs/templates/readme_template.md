# The template

Every package README has the same sections, in this order. Four of them are the README goals from your documentation plan:

| Section | Your goal | Question it answers |
| --- | --- | --- |
| Title and intro | Purpose of the package | What is this for, and what does it not do? |
| Subfolder READMEs (optional) | (added) | Is the part I need documented in its own README? |
| Which one do I need? | (added) | I have this problem, what do I use? |
| Shared concepts | Main abstractions and types | What do I need to know before using any of it? |
| How they fit together | How functions work together | What does normal use look like, start to finish? |
| Patterns | Recommended usage patterns | How do I solve the common harder cases? |
| Related | (added) | Where do I go next? |

"Which one do I need?" is added because it lets a person or an agent find the right function without reading the source.

"Subfolder READMEs" is only for a package with a subfolder large enough to have its own README. Leave it out otherwise. It looks like this:

```md
## Subfolder READMEs

| Subfolder | What it covers | README |
| --- | --- | --- |
| `url/` | Turning filters into URL params and back | [`url/README.md`](./url/README.md) |
```

If the README isn't written yet, write its path without a link and add this under the table:

```md
> [!NOTE]
> `./url/README.md` will be added soon.
```
