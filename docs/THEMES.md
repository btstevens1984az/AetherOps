# Themes

AetherOps includes five themes. Settings stores the choice in the browser and applies it with `data-theme` on the document element.

| Theme | ID | Character |
| --- | --- | --- |
| Ion | `ion` | Cyan glass over deep space navy. This is the default. |
| Obsidian | `obsidian` | Near-black surfaces with warm gold instrumentation. |
| Glacier | `glacier` | Light ice panels, steel type, and arctic blue status. |
| Phosphor | `phosphor` | Deep forest black with living terminal green. |
| Ember | `ember` | Charcoal night with ember orange and copper highlights. |

Each theme is a set of CSS custom properties in `src/app.css`: background, panel, text, accent, danger, and border. Switching a theme does not reload the console or clear the current target.

![Ion](media/hero-ion.png)

![Obsidian](media/theme-obsidian.png)

![Glacier](media/theme-glacier.png)

![Phosphor](media/theme-phosphor.png)

![Ember](media/theme-ember.png)
