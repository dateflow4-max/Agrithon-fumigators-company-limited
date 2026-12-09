# Agrithon: Five services section

## Files
- `section.html`: the section markup only. Paste it into any page.
- `styles.css`: styling for the section. Include it in the page's `<head>`.
- `script.js`: scroll behaviour (horizontal track, counter, photo loading). Include it before `</body>`.
- `index.html`: a demo page that shows the section working. Open it in a browser.
- `image-prompts.txt`: prompts for the five photos.
- `images/`: put the five generated photos here, with the exact names listed in `image-prompts.txt`.

## Using it in another app
1. Paste the contents of `section.html` where you want the section.
2. Add `styles.css` to the page styles (or paste its contents into the app's custom CSS).
3. Add `script.js` to the page scripts (or paste its contents into the app's custom JavaScript).
4. Put the images in a folder the page can reach, and keep the same relative path (`images/...`). If the app can't serve local files, upload the images and change each `data-img` value to the uploaded URL.

Without the photos, each card shows its colour gradient, so the section still works.

## Editing
- Change a service name or description: edit the `<h4>` and `<p>` inside each `.svc` card.
- Change a card's colour: edit `--b` and `--c` in its `style` attribute.
- Change the heading: edit the `<h2>` in `.hhead`.
