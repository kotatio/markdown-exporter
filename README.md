# Markdown Exporter

Extension Chrome qui exporte n'importe quelle page web en Markdown propre, avec ses métadonnées. Pratique pour garder une page, la verser dans tes notes ou la donner à une IA.

*A Chrome extension that exports any web page as clean Markdown with metadata. Interface in French.*

## Ce qu'elle fait

Un clic sur l'icône, puis **Exporter en .md** : la page est nettoyée (menus, publicités et scripts en moins), convertie en Markdown et téléchargée en fichier `.md`, avec en tête son titre, son adresse et sa date de publication quand elle existe.

## Installer

1. Télécharge ce dépôt (bouton *Code*, puis *Download ZIP*) et décompresse-le.
2. Ouvre `chrome://extensions` et active le **mode développeur**.
3. Clique sur **Charger l'extension non empaquetée** et choisis le dossier.

Fonctionne aussi dans les navigateurs basés sur Chromium (Dia, Arc, Brave, Edge).

## Tes données

La conversion se fait entièrement dans ton navigateur. Rien n'est envoyé nulle part. L'extension ne lit que l'onglet sur lequel tu cliques.

## Licence

MIT. Fait par [Johan Bocquet](https://johanbocquet.com), avec Claude. La conversion HTML vers Markdown repose sur [Turndown](https://github.com/mixmark-io/turndown) (MIT, Dom Christie), inclus dans `turndown.js`.
