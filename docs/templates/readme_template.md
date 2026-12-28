# The template

Every package README has the same sections, in this order. Four of them are the README goals from your documentation plan:

| Section | Your goal | Question it answers |
| --- | --- | --- |
| Title and intro | Purpose of the package | What is this for, and what does it not do? |
| Folders (optional) | (added) | What is in each folder, and where does new code go? |
| Which one do I need? | (added) | I have this problem, what do I use? |
| Shared concepts | Main abstractions and types | What do I need to know before using any of it? |
| How they fit together | How functions work together | What does normal use look like, start to finish? |
| Patterns | Recommended usage patterns | How do I solve the common harder cases? |
| Related | (added) | Where do I go next? |

"Which one do I need?" is added because it lets a person or an agent find the right function without reading the source.

"Folders" is only for a package or folder with subfolders worth explaining. Leave it out otherwise. Link the folder name if the folder has its own README. It looks like this:

```md
## Folders

| Folder | What it is | Examples |
| --- | --- | --- |
| [`blocks/`](./src/blocks/README.md) | Components made for one part of an app | `KPI`, `LoginForm` |
| `components/` | General components you can use anywhere | `Dropdown`, `Modal` |
```

If it isn't obvious where new code goes, add the rule under the table, eg "If it only makes sense in one part of an app, put it in `blocks/`."
