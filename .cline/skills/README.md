# Cline skills

Project-scoped [Cline](https://cline.bot) agent skills for ApexFun. Each skill
is a folder with a `SKILL.md` (YAML frontmatter + instructions). Cline discovers
these from `.cline/skills/<name>/SKILL.md` in the workspace.

| Skill | When to use |
|---|---|
| [`code-review`](code-review/SKILL.md) | Review a diff/branch for bugs, security, and spec fit before merge. |
| [`implement`](implement/SKILL.md) | Build, add, implement, or fix a feature end-to-end with validation. |

Both skills follow the Matt Peacock code-review / implement agent-skill pattern
and are adapted to the ApexFun rules in `AGENTS.md` and the `specs/` folder:
specs are authoritative, Server Actions call the runner over HTTP (never `aer`
on Vercel or Edge Functions), and every card ships English + pt-BR copy.

Invoke by name in Cline (e.g. "use the code-review skill on this branch").

## Adding a skill

1. Create `.cline/skills/<name>/SKILL.md`.
2. Frontmatter needs `name` (lowercase, hyphens) and a third-person
   `description` that says what it does and when to use it.
3. Keep `SKILL.md` focused; put long reference material in sibling files and
   link them one level deep.
