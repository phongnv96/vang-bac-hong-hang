---
name: Vàng Bạc Hồng Hằng
description: Wine velvet and polished gold for the shop's public pages.
colors:
  primary: "#e6b450"
  primary-foreground: "#21060d"
  gold-light: "#fbe3a6"
  gold-satin-light: "#f7dfa2"
  gold-satin: "#e9bd62"
  gold-pressed: "#d6a145"
  gold-field-glow: "#fbeac0"
  gold-field-light: "#efcf8b"
  gold-field-deep: "#dcae58"
  gold-rule: "#a97a35"
  background: "#21060d"
  velvet: "#2f0912"
  velvet-stage: "#3b0c18"
  velvet-wine: "#5a0f22"
  velvet-glow: "#7a1a30"
  wine-line: "#8a1f36"
  card: "#2e0a13"
  secondary: "#3f0f1b"
  border: "#5f2a2e"
  foreground: "#fbeee6"
  muted-foreground: "#d3aeaa"
  gain: "#9be0a8"
  enamel: "#fff3e8"
  enamel-wine: "#4a0d1c"
typography:
  display:
    fontFamily: "EB Garamond Italic, ui-sans-serif, system-ui, sans-serif"
    fontSize: "min(14.4vw, 6rem, 12.5svh)"
    fontWeight: 600
    lineHeight: 1.3
  headline:
    fontFamily: "EB Garamond Italic, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.75rem, 3.1vw, 3rem)"
    fontWeight: 700
    lineHeight: 1.26
    letterSpacing: "-0.015em"
  phone:
    fontFamily: "EB Garamond Italic, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 7vw, 6rem)"
    fontWeight: 500
    lineHeight: 1.15
    letterSpacing: "-0.03em"
  banner-text:
    fontFamily: "EB Garamond Italic, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.125rem, 1.4vw, 1.3125rem)"
    fontWeight: 400
    lineHeight: 1.45
  title:
    fontFamily: "EB Garamond Italic, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.25rem, 1.6vw, 1.5rem)"
    fontWeight: 600
    lineHeight: 1.4
  body-lead:
    fontFamily: "EB Garamond Italic, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.0625rem, 1.3vw, 1.25rem)"
    fontWeight: 400
    lineHeight: 1.65
  body:
    fontFamily: "EB Garamond Italic, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "EB Garamond Italic, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 500
  note:
    fontFamily: "EB Garamond Italic, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
rounded:
  none: "0"
spacing:
  action-gap: "0.75rem"
  wall-gap: "clamp(1.25rem, 2.6vw, 2.75rem)"
  wall-row-gap: "clamp(2.5rem, 5vw, 5rem)"
  gutter: "clamp(1.25rem, 4vw, 4rem)"
  block: "clamp(2.5rem, 5vw, 4.5rem)"
  section: "clamp(5rem, 11vw, 10rem)"
components:
  button-primary:
    backgroundColor: "{colors.gold-satin}"
    textColor: "{colors.primary-foreground}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0 1.5rem"
    height: "3.25rem"
  button-primary-active:
    backgroundColor: "{colors.gold-pressed}"
  button-secondary:
    backgroundColor: "#21060db3"
    textColor: "{colors.gold-light}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0 1.5rem"
    height: "3.25rem"
  button-secondary-hover:
    backgroundColor: "{colors.velvet-wine}"
  link-quiet:
    textColor: "{colors.gold-light}"
    typography: "{typography.label}"
    padding: "0 1rem"
    height: "3.25rem"
  button-compact:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.none}"
    height: "2.25rem"
  gold-field:
    backgroundColor: "{colors.gold-field-light}"
    textColor: "{colors.primary-foreground}"
---

# Design System: Vàng Bạc Hồng Hằng

## Overview

**Creative North Star: "The Velvet Case"**

Opening a jeweller's case: dark wine velvet taken from the logo, and gold as the thing that catches the light. This is a gold shop recognisable at a glance, played straight and at full craft. Headings are written in the hand of the shop's name and lifted by enamel and gold; an italic of the same slant carries what has to be read. Sections are generous, surfaces are few, and nothing competes with the metal.

**Scope.** The system covers pages under the `.theme-shop` wrapper: home and `/san-pham`. The home page is its reference; `/san-pham` so far inherits the colors, typeface and square radii, but its layout and plain headings predate this system. The TV board (`/bang-gia-vang`, which must run in WebView 66), `/admin`, `/tai-khoan` and `/dang-nhap` keep the older red and gold tokens in `app/globals.css` and are not part of it; all but the TV board share the typeface.

**Key Characteristics:**
- Wine velvet ground, blush-white text, polished gold
- Great Vibes for names and headings, EB Garamond Italic for everything read or typed; section titles in ivory enamel after a golden initial, over a pen flourish that loops around a stone
- Quiet wine silk, satin gold and velvet grain, so flat color reads as material
- Square corners and hairline rules, no cards
- Real-time linked rings as the banner's one focal point, and the shop's own animated line icons

## Colors

Near-black wine reds with one warm metal; every neutral is tinted toward the velvet.

### Primary
- **Polished Gold** (`primary`): the wordmark, icons, the phone number, the compact header button. At 35% it draws hairlines on velvet; at 60%, the secondary button's border.
- **Gold Light** (`gold-light`): table headings, secondary button text, the lighter line of an icon, hover on gold text, the focus outline.
- **Satin Gold** (`gold-satin-light`, `gold-satin`, `gold-pressed`): the 175 degree gradient of the primary button. Its last stop alone is the pressed state.
- **Gold Field** (`gold-field-glow`, `gold-field-light`, `gold-field-deep`): the one gold section, a 160 degree gradient lit from the top right.
- **Gold Rule** (`gold-rule`): hairlines in tables on velvet.

### Neutral
- **Deep Velvet** (`background`): page ground, and the text color on gold.
- **Velvet** (`velvet`): a flat section shift. **Velvet Stage** (`velvet-stage`): the top of the ring scene and the ground of the app icon. **Velvet Glow** (`velvet-glow`): the light behind the ring.
- **Wine** (`velvet-wine`): the top of the closing gradient, and hover on the secondary button. **Wine Line** (`wine-line`): the second line of icons on the gold field.
- **Card** (`card`), **Secondary** (`secondary`), **Border** (`border`): menus, image placeholders and dividers in shared components.
- **Blush White** (`foreground`): text on velvet. **Dusty Rose** (`muted-foreground`): notes and secondary text.
- **Ivory Enamel** (`enamel`): the letters of the shop's name and of section titles on velvet, with a golden edge. **Wine Enamel** (`enamel-wine`): the same letters on the gold field.
- **Gain Green** (`gain`): a profit figure, always with its plus sign.

### Named Rules
**The One Gold Field Rule.** A page has at most one section filled with gold. On it, text and icon lines are Deep Velvet, rules are Deep Velvet at 25%, and the second icon line is Wine Line.

**The Theme Wrapper Rule.** These tokens exist only inside `.theme-shop`. Anything rendered in a portal (sheet, dialog, dropdown) must carry the `theme-shop` class itself, or it falls back to the older red and gold.

## Typography

**Font:** EB Garamond Italic 400, 500, 600 and 700 (`--font-body`, with system-ui), Latin and Vietnamese subsets

**Character:** A flowing, joined hand for names, and an italic with the same slant and contrast for prices and text.

### Hierarchy
- **Display** (600, 1.3): "Hồng Hằng" on the banner only, on one line at every width.
- **Headline** (700, 1.26): section titles, always through `SectionTitle`, balanced wrapping.
- **Phone** (500, 1.15): the phone number that closes the page.
- **Banner text** (400, 1.45): the one sentence under the name.
- **Title** (600, 1.4): names of services. Photo names and rows of the price board use 500.
- **Body lead** (400, 1.65): the paragraph beside or under a heading, at most 38rem wide.
- **Body** (400, 1.6): descriptions, at most 32rem wide.
- **Label** (500): buttons. **Note** (400): photo notes and captions.

The wordmark is the script, never in capitals, beside the logo.

### Named Rules
**The Hand and Print Rule.** Two faces, asked for by the owner. Great Vibes (`.heading`, `--font-hand`) for the shop's name, headings, names of services and pieces and the sentence on the banner: from 24px, never bold, in capitals or spaced out, and never for figures. EB Garamond Italic (`--font-body`) for everything that has to be read quickly: prices, phone numbers, menus, buttons, text and forms; it shares the slant and the thick and thin of the script, with letters and figures that stand apart. Figures are always lining, in tables tabular. The TV board alone keeps its own faces.

**The Material Rank Rule.** A section title stands out by enamel, a golden initial and the flourish with its stone, never by plain text made larger. Everything below it stays plain.

**The Clear Accent Rule.** Lines of display text keep a line-height of 1.26 or more, and nothing overlaps a Vietnamese accent. The rings rest above the name.

**The Straight Figures Rule.** Prices use tabular lining figures, aligned right.

## Layout

Full-width sections share one side gutter (`gutter`) with the header and footer, and one vertical measure (`section`). Text starts at the left gutter; only the banner is centred, one column at the foot of the first view. The layout has one breakpoint, 860px. The header grows at 768px and shows its links from 1024px.

Above it: heading and lead sit side by side (1.4fr / 1fr), photographs hang staggered on a 12-column wall (columns 1 to 8 beside 9 to 12, then 2 to 5 beside 6 to 12, the right one of each pair set lower), and the gold field splits photograph and text 5fr / 7fr. The large photographs are 3:2, the others 4:5. Below 860px, everything is one column and paired actions share the row.

The header is sticky (5rem, 4rem on small screens) and lies over the first section's velvet.

## Elevation & Depth

No box shadows. Depth comes from velvet tones, the broad folds of the silk, and the real thickness of the lettering and rings. The closing contact section carries a fine velvet nap: SVG noise at 16%, soft-light. Section titles have a cast side and a soft contact shadow, drawn with text-shadow; no other text has one. Gold is satin, a gentle gradient, never a flat fill on large areas. A caption laid on a photograph sits on a fade to Deep Velvet. The header is a translucent velvet gradient with a light blur.

## Shapes

Every corner is square (`none`), on buttons, photographs, fields and menus. Division is by 1px rules: Gold Rule in tables, Polished Gold at 35% elsewhere on velvet, Deep Velvet at 25% on the gold field. Round forms belong to the ring and to the line icons. The app icon (`app/icon.svg`) is the H and its stone on a softly rounded velvet tile.

## Components

### Buttons
- **Shape:** square bars, 3.25rem high. The header uses compact 2.25rem ones in flat Polished Gold.
- **Primary:** satin gold with Deep Velvet text and an engraved line, 1px at 30% Deep Velvet, 5px inside the edge. On hover a band of light runs across once (700ms); pressed, it flattens to its darkest gold.
- **Secondary:** 70% Deep Velvet, Gold Light text, a 1px gold border at 60%. On hover it fills with Wine and the border brightens.
- **Quiet link:** the second action of the banner. Gold Light text, no box, a thin gold underline at 50% that brightens on hover; as tall as the button beside it.
- **Focus:** 2px Gold Light outline, 3px offset. It is drawn for velvet; no control sits on the gold field today.

### Logo (signature)
`Logo` (`src/components/brand/logo.tsx`): the H of the shop's name, in Great Vibes, laid through a ring with one stone. The ring is open where the letter runs through it. It is written once on load; hovering its link turns the stone. Smallest size 2.5rem; below that use `app/icon.svg`, the H and the stone without the ring on a velvet tile.

### Brand icons (signature)
The shop's own set in `src/components/brand/brand-icon.tsx`: ring, wedding, necklace, bracelet, craft, guarantee, exchange, ledger, phone, chat, place.
- **Drawing:** a 48 grid, no fills, round caps, ends that curl like the script. `Nib` (`src/components/brand/nib.tsx`) lays each line along a slanted nib, so it is thick downwards and a hairline across, like Great Vibes. One line in the text color plus a second, lighter line for what glitters (`--icon-light`).
- **Weight:** `--icon-line` is the hairline and gets thinner as the icon grows: 1.2 by default (1.25 to 2.5rem), 0.95 beside photo names (2.5rem) and 0.75 for services (4rem). `--nib` stays 1.4.
- **Motion:** once in view the line draws itself (1.1s), then the piece makes one gesture of its craft: the hammer strikes, the scale weighs, the stamp lands. Hovering the link, button or `data-icon-host` around it repeats the gesture. With reduced motion, or without scripting, the finished drawing simply stands there.
- **Use:** always beside its word, hidden from screen readers. Lucide stays for plain interface controls (menu, account, mail).

### Navigation
Sans links (0.875rem, 500) in Blush White at 80%, gold on hover. Below 1024px they move into a side sheet, larger and uppercase. The logo and wordmark sit at the left; the gold phone button is at the right of the header, or below the links in the sheet.

### Framed photograph
A square-cornered photograph linking to the products. Below it, on one line: a 2.5rem icon, the name, and a gold hairline that runs to the edge. On hover the picture scales to 1.035 over 1200ms, the hairline turns full gold and the icon repeats its gesture. Photographs open once by clip-path as they scroll in, where the browser supports view timelines.

### Account book
The ledger section is one open book, centred, at most 78rem wide: two equal pages of ivory paper that sink into the spine, gilt page edges below, a soft shadow on the velvet. Invitation left, sample entry right, both centred in height. On paper, text is Velvet Stage wine, rules are Gold Rule, a gain is deep green (#17603a) and the result closes with a double line. It opens flat as it scrolls in. Below 860px the pages lie one above the other. Paper appears only here and on the jewellery tag.

### Jewellery tag
In the closing contact section, right half, from 860px up: a paper tag with cut corners and a gold edge, 20rem wide, on a gold thread through an eyelet. It carries the name, the Zalo QR code (`zalo-qr.tsx`, dark wine on paper, always scannable) and one line. It swings out as it scrolls in and rests at -3 degrees. On small screens it is left out, the Zalo button does the same.

### Price board (signature)
A lacquered board seen through the ring, at most 58rem wide, in a gilt frame whose corners are strokes of the same pen as the headings, broad downwards and thin across. Everything hangs on its middle axis: what the shop pays on the left in ivory, the name of the piece, what it asks on the right in gold. Names are set in the text face like the prices, not in the script: they are looked up, not admired. Rows are parted by hairlines that fade towards the frame. A single missing price is a dash; when nothing is posted the table gives way to the names of the pieces and a line asking the visitor to call.

### Section title (signature)
`SectionTitle` (`src/components/brand/section-title.tsx`), the one heading for sections.
- **Letters:** Ivory Enamel with a cast side in darker gold and a soft shadow on the cloth. The initial is Polished Gold at 1.3em, as at the head of a written page. No rim: it would fill the hairlines of the script.
- **Flourish:** below, one stroke of the same pen, at most 26rem wide, that loops around a single brilliant. It is written as the title scrolls in, then the stone is set.
- **On the gold field** (`onGold`): Wine Enamel, a Wine Line initial and a brown flourish.
- **Motion:** as it scrolls in, the letters rise, the flourish is written, the stone turns into place. With reduced motion, or without view timelines, it simply stands there.

### Banner and ring stage (signature)
A pinned scene, 340svh long, on the home page only.
- **Ground:** wine silk, a shader with clear satin folds that drift; the light follows the pointer, and the cloth is darker behind the name and the text. It fades into the flat velvet gradient, which is also what shows without WebGL.
- **Rings:** a plain polished gold band linked with a slim ring set with stones. The shop's name is engraved inside the plain one, three times around. They rest above the name, sized to the free space between header and name.
- **Column:** the name as a pendant (`name-necklace.ts`), one sentence, the gold Zalo button and a quiet link to today's prices. The page keeps the place for the name and shows it as plain text without WebGL.
- **Pendant:** "Hồng Hằng" in drawn script, ivory with a gold rim, never the gold of the rings. Small stones in gold collets run along its broad strokes (`name-stones.ts`); the hairlines stay plain, so the name still reads at once. Its outlines come from Great Vibes. The chain is hooked to its first and last stroke and never crosses it.
- **Chain:** one thin gold chain climbs from both ends of the name to the upper corners. It fills the sides with a single line; do not add objects there. On load the necklace is let down and swings out once.
- **Entrance:** once, the letters stand up one after another and the rings swing in from the right.
- **Scroll:** the column fades, the stone ring slips out, the plain band faces the visitor until its opening frames today's prices, then passes the screen edge. The rings never cover the actions.
- **Still version:** with reduced motion or no scripting, nothing pins and the board follows below.

**The One Focal Point Rule.** The banner has one focal point, the rings. Anything new there has to replace something.

## Do's and Don'ts

### Do:
- **Do** take colors from the theme tokens and keep gold for actions, icons, figures and the one gold field.
- **Do** label every stock photograph "Ảnh minh họa" until the owner's own photographs replace it.
- **Do** mark example figures as examples, as the ledger table does.
- **Do** give every moving effect a still version that shows all the content.
- **Do** draw a new brand icon in the same set: 48 grid, one line plus a lighter one, one gesture that shows what the thing does.
- **Do** open every new section with `SectionTitle`, and pass `onGold` on the gold field.
- **Do** test display type with stacked accents ("Hồng Hằng") at every width.

### Don't:
- **Don't** put a washed-out stock photograph under a centred headline.
- **Don't** add a second typeface, or make a heading from plain enlarged text.
- **Don't** use enamel, the golden initial or the flourish on anything but the shop's name and section titles.
- **Don't** round corners or add box shadows.
- **Don't** apply this theme to the TV board, admin, account or sign-in pages.
- **Don't** repeat the ring stage on other pages; it belongs to the home page.
