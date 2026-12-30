# Markdown Exporter

**A Chrome extension that saves any web page as a clean Markdown file, with its metadata.**

Keep an article, drop it into your notes (Obsidian, Notion, a Git repository), or hand it to an AI without the menus, ads and pop-ups around it. One click, one `.md` file.

<img src="docs/popup.png" width="300" alt="The extension popup">

> The interface is in French.

## What you get

Click the icon, then **Exporter en .md**. The page is cleaned up, converted to Markdown and downloaded, with a YAML header:

```markdown
---
title: "Page title"
author: "Author, when the page says so"
date: "Publication date, when the page says so"
source: https://example.com/article
exported: 2026-12-30
site: "Site name"
---

# Page title

*Author | Date | Site name*

The article, in Markdown: headings, lists, links, images, tables and code blocks.
```

What gets removed: scripts, navigation, headers and footers, sidebars, related articles, comments, share buttons, newsletter boxes, ads and pop-ups. Links lose their `javascript:` targets, and empty links are dropped.

## Install

Markdown Exporter is not on the Chrome Web Store. Install it in developer mode:

1. Download this repository (*Code* → *Download ZIP*) and unzip it.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the unzipped folder.

Works in Chromium-based browsers: Chrome, Dia, Arc, Brave, Edge.

## Privacy

The conversion runs entirely in your browser. Nothing is sent anywhere. The extension only reads the tab you click on, and only when you click.

| Permission | Why |
|---|---|
| `activeTab`, `scripting` | Read the current page when you click Export |
| `downloads` | Save the `.md` file |

## Credits and license

[MIT](LICENSE). Built by [Johan Bocquet](https://johanbocquet.com) with Claude. HTML to Markdown conversion by [Turndown](https://github.com/mixmark-io/turndown) (MIT, Dom Christie), bundled as `turndown.js`.
