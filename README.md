# jaddysupply

## UI/UX Pro Max plugin

This repository is configured to use the [`ui-ux-pro-max`](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)
Claude Code plugin, which provides professional UI/UX design intelligence
(design styles, color palettes, font pairings, chart templates, and
stack-specific guidelines across 18+ frameworks).

The marketplace and plugin are declared in [`.claude/settings.json`](.claude/settings.json).
When you open this project in Claude Code and trust the folder, you'll be
prompted to add the `ui-ux-pro-max-skill` marketplace, and the
`ui-ux-pro-max` plugin is enabled by default.

### Manual setup

If you prefer to add it yourself in an interactive Claude Code session:

```
/plugin marketplace add nextlevelbuilder/ui-ux-pro-max-skill
/plugin install ui-ux-pro-max@ui-ux-pro-max-skill
```

Once installed, the skill auto-activates for UI/UX work or via the
`/ui-ux-pro-max` slash command.
