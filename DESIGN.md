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
  enamel: "#fff3e8"
  enamel-wine: "#4a0d1c"
  lacquer: "#17040a"
  paper-light: "#fdf3dd"
  paper: "#f3e0b8"
  gain: "#17603a"
typography:
  headline:
    fontFamily: "Great Vibes, cursive"
    fontSize: "clamp(2.625rem, 5vw, 4.75rem)"
    fontWeight: 400
    lineHeight: 1.22
  title:
    fontFamily: "Great Vibes, cursive"
    fontSize: "clamp(1.875rem, 2.5vw, 2.375rem)"
    fontWeight: 400
    lineHeight: 1.25
  piece:
    fontFamily: "Great Vibes, cursive"
    fontSize: "clamp(2rem, 2.9vw, 2.75rem)"
    fontWeight: 400
    lineHeight: 1.3
  banner-text:
    fontFamily: "Great Vibes, cursive"
    fontSize: "clamp(1.75rem, 2.5vw, 2.25rem)"
    fontWeight: 400
    lineHeight: 1.3
  phone:
    fontFamily: "EB Garamond, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 7vw, 6rem)"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.03em"
  price:
    fontFamily: "EB Garamond, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(min(1.0625rem, 4.3vw), 2.8vw, 2.25rem)"
    fontWeight: 600
  price-name:
    fontFamily: "EB Garamond, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(min(1.125rem, 4.6vw), 2.4vw, 1.875rem)"
    fontWeight: 600
    lineHeight: 1.2
  body-lead:
    fontFamily: "EB Garamond, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.0625rem, 1.3vw, 1.25rem)"
    fontWeight: 500
    lineHeight: 1.65
  body:
    fontFamily: "EB Garamond, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 500
    lineHeight: 1.6
  label:
    fontFamily: "EB Garamond, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 700
  note:
    fontFamily: "EB Garamond, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 500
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
  price-board:
    backgroundColor: "{colors.lacquer}"
    textColor: "{colors.foreground}"
    typography: "{typography.price}"
    width: "58rem"
  account-book:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.velvet-stage}"
    rounded: "{rounded.none}"
    width: "78rem"
  jewellery-tag:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.velvet-stage}"
    width: "20rem"
---

# Design System: Vàng Bạc Hồng Hằng

## Overview

**Creative North Star: "The Velvet Case"**

Opening a jeweller's case: dark wine velvet taken from the logo, and gold as the thing that catches the light. This is a gold shop recognisable at a glance, played straight and at full craft. Headings are written in the hand of the shop's name and lifted by enamel and gold; an italic of the same slant carries what has to be read. Sections are generous. Where a surface is needed it is an object of the trade: a lacquered price board, an account book, a jewellery tag, never a generic card.

**Scope.** The system covers pages under the `.theme-shop` wrapper: home, `/san-pham`, the page of each piece and the four corners (`/tich-tru`, `/do-cuoi`, `/trang-suc-vang`, `/trang-suc-bac`). The home page is its reference. The TV board (`/bang-gia-vang`, which must run in WebView 66), `/admin`, `/tai-khoan` and `/dang-nhap` keep the older red and gold tokens in `app/globals.css` and are not part of it; all but the TV board share the two typefaces.

**Key Characteristics:**
- Wine velvet ground, blush-white text, polished gold
- Great Vibes for names and headings, EB Garamond Italic for everything read or typed; section titles in ivory enamel after a golden initial, over a pen flourish that loops around a stone
- Moving wine silk, satin gold, velvet grain and ivory paper, so flat color reads as material
- Square controls and hairline rules; surfaces are objects of the trade, not cards
- Real-time linked rings as the banner's one focal point, and the shop's own logo and animated icons, drawn with the pen of the headings

## Colors

Near-black wine reds with one warm metal; every neutral is tinted toward the velvet.

### Primary
- **Polished Gold** (`primary`): the logo and wordmark, icons, the initial and flourish of a section title, selling prices, the frame of the price board, the phone number, the compact header button. At 35% it draws hairlines on velvet; at 60%, the secondary button's border.
- **Gold Light** (`gold-light`): headings of the price columns, secondary button text, the lighter line of an icon, hover on gold text, the focus outline.
- **Satin Gold** (`gold-satin-light`, `gold-satin`, `gold-pressed`): the 175 degree gradient of the primary button. Its last stop alone is the pressed state.
- **Gold Field** (`gold-field-glow`, `gold-field-light`, `gold-field-deep`): the one gold section, a 160 degree gradient lit from the top right.
- **Gold Rule** (`gold-rule`): hairlines in the price board and the account book.

### Neutral
- **Deep Velvet** (`background`): page ground, and the text color on gold.
- **Velvet** (`velvet`): a flat section shift. **Velvet Stage** (`velvet-stage`): the top of the ring scene, the ground of the app icon, and the ink on paper. **Velvet Glow** (`velvet-glow`): the light behind the ring.
- **Wine** (`velvet-wine`): the top of the closing gradient, and hover on the secondary button. **Wine Line** (`wine-line`): the second line of icons and the initial of a title on the gold field and on paper, and the name on the tag.
- **Card** (`card`), **Secondary** (`secondary`), **Border** (`border`): menus, image placeholders and dividers in shared components.
- **Blush White** (`foreground`): text on velvet. **Dusty Rose** (`muted-foreground`): notes and secondary text.
- **Ivory Enamel** (`enamel`): the letters of the shop's name and of section titles on velvet, with a golden edge. **Wine Enamel** (`enamel-wine`): the same letters on the gold field and on paper.
- **Lacquer** (`lacquer`): the ground of the price board, at 70% under a wine glow from its top edge.
- **Ivory Paper** (`paper-light` to `paper`): the pages of the account book, the jewellery tag, the price sheet of a piece and the sheet of the savings corner, nowhere else.
- **Gain Green** (`gain`): a profit figure on paper, always with its plus sign.

### Named Rules
**The One Gold Field Rule.** A page has at most one section filled with gold. On it, text and icon lines are Deep Velvet, rules are Deep Velvet at 25%, and the second icon line is Wine Line.

**The Theme Wrapper Rule.** These tokens exist only inside `.theme-shop`. Anything rendered in a portal (sheet, dialog, dropdown) must carry the `theme-shop` class itself, or it falls back to the older red and gold.

## Typography

**Display Font:** Great Vibes 400 (`--font-hand`, with cursive), through the class `heading`
**Body Font:** EB Garamond Italic, variable weight (`--font-body`, with system-ui)

Both in the Latin and Vietnamese subsets.

**Character:** A flowing, joined hand for names, and an italic with the same slant and contrast for prices and text.

### Hierarchy
- **Headline** (400, 1.22): section titles, always through `SectionTitle`, balanced wrapping. Its initial is 1.3 times as large.
- **Title** (400, 1.25): names of services and of a season. **Piece** (400, 1.3): names of the four corners on their doors. Names of real pieces are in the text face, 700.
- **Banner text** (400, 1.3): the one sentence under the name.
- **Phone** (700, 1.15): the phone number that closes the page.
- **Price** (600) and **Price name** (600, 1.2): figures and names of the price board.
- **Body lead** (500, 1.65): the paragraph beside or under a heading, at most 38rem wide.
- **Body** (500, 1.6): descriptions, at most 32rem wide.
- **Label** (700): buttons. **Note** (500): photo notes and captions.

The name on the banner is not type but a drawn pendant, see Banner. Both faces have small lowercase letters: the text face is evened out with `font-size-adjust: 0.48`, the script with larger sizes and a stroke of 0.014em.

The wordmark is the script, never in capitals, beside the logo.

### Named Rules
**The Hand and Print Rule.** Two faces, asked for by the owner. Great Vibes (`.heading`, `--font-hand`) for the shop's name, headings, names of services and of the four corners, and the sentence on the banner: from 28px, never bold, in capitals or spaced out, and never for figures. EB Garamond Italic (`--font-body`) for everything that has to be read quickly: prices, names of gold on the price board, phone numbers, menus, buttons, text and forms; it shares the slant and the thick and thin of the script, with letters and figures that stand apart. Figures are always lining, in tables tabular. The TV board alone keeps its own faces.

**The Material Rank Rule.** A section title stands out by enamel, a golden initial and the flourish with its stone, never by plain text made larger. Everything below it stays plain.

**The Clear Accent Rule.** Lines of display text keep a line-height of 1.2 or more, and nothing overlaps a Vietnamese accent. The rings rest above the name.

**The Straight Figures Rule.** Prices use tabular lining figures. They are centred in the two columns of the price board and aligned right in the account book.

## Layout

Full-width sections share one side gutter (`gutter`) with the header and footer, and one vertical measure (`section`). Text starts at the left gutter. Three things hang on the middle axis instead: the banner, the price board and the account book. The layout has one breakpoint, 860px. The header grows at 768px and shows its links from 1024px.

Above it: heading and lead sit side by side (1.4fr / 1fr), the gold field splits photograph and text 5fr / 7fr, the account book has two equal pages, and the closing section sets contact and jewellery tag 1.25fr / 1fr. Below 860px, everything is one column, the tag is left out and paired actions share the row or stack.

The header is sticky (5rem, 4rem on small screens) and lies over the first section's velvet.

## Elevation & Depth

No box shadows on interface parts. Depth comes from velvet tones, the folds of the silk, and the real thickness of the lettering and rings. Only paper casts a shadow, because it lies on the velvet. The closing contact section carries a fine velvet nap: SVG noise at 16%, soft-light. Section titles have a cast side and a soft contact shadow, drawn with text-shadow; no other text has one. Gold is satin, a gentle gradient, never a flat fill on large areas. A caption laid on a photograph sits on a fade to Deep Velvet. The header is a translucent velvet gradient with a light blur.

### Shadow Vocabulary
- **Book on velvet** (`drop-shadow(0 1.75rem 2rem #0000008c)`): the account book.
- **Hanging tag** (`drop-shadow(0 1.5rem 1.5rem #0000008c)`): the jewellery tag.
- **Title cast** (`text-shadow: 0 0.012em 0`, `0.004em 0.024em 0`, `0.02em 0.07em 0.06em`): side and shadow of section titles.

## Shapes

Controls, photographs, fields and menus have square corners (`none`). Division is by 1px rules: Gold Rule in tables, Polished Gold at 35% elsewhere on velvet, Deep Velvet at 25% on the gold field. The objects keep the outline they have in life: the price board and the tray have pen-drawn curled corners (`src/components/brand/gilt-frame.tsx`), the pages of the book sink into the spine, the tag has two cut corners and an eyelet. Lines that are drawn, in logo, icons, flourish and frame, are thick downwards and thin across, as the nib of the script leaves them. The app icon (`app/icon.svg`) is the H and its stone on a softly rounded velvet tile.

## Components

### Buttons
- **Shape:** square bars, 3.25rem high. The header uses compact 2.25rem ones in flat Polished Gold.
- **Primary:** satin gold with Deep Velvet text and an engraved line, 1px at 30% Deep Velvet, 5px inside the edge. On hover a band of light runs across once (700ms); pressed, it flattens to its darkest gold.
- **Secondary:** 70% Deep Velvet, Gold Light text, a 1px gold border at 60%. On hover it fills with Wine and the border brightens.
- **Quiet link:** the second action of the banner. Gold Light text, no box, a thin gold underline at 50% that brightens on hover; as tall as the button beside it.
- **Focus:** 2px Gold Light outline, 3px offset. On paper the outline is the ink color.

### Logo (signature)
`Logo` (`src/components/brand/logo.tsx`): the H of the shop's name, in Great Vibes, laid through a ring with one stone. The ring is open where the letter runs through it. It is written once on load; hovering its link turns the stone. Smallest size 2.5rem; below that use `app/icon.svg`, the H and the stone without the ring on a velvet tile.

### Brand icons (signature)
The shop's own set in `src/components/brand/brand-icon.tsx`: ring, wedding, necklace, bracelet, craft, guarantee, exchange, ledger, phone, chat, place.
- **Drawing:** a 48 grid, no fills, round caps, ends that curl like the script. `Nib` (`src/components/brand/nib.tsx`) lays each line along a slanted nib, so it is thick downwards and a hairline across, like Great Vibes. One line in the text color plus a second, lighter line for what glitters (`--icon-light`).
- **Weight:** `--icon-line` is the hairline and gets thinner as the icon grows: 1.2 by default (1.25 to 2.5rem), 0.75 for services (4rem). `--nib` stays 1.4.
- **Motion:** once in view the line draws itself (1.1s), then the piece makes one gesture of its craft: the hammer strikes, the scale weighs, the stamp lands. Hovering the link, button or `data-icon-host` around it repeats the gesture. With reduced motion, or without scripting, the finished drawing simply stands there.
- **Use:** always beside its word, hidden from screen readers. Lucide stays for plain interface controls (menu, account, mail).

### Navigation
Links in the text face (0.875rem, 500) in Blush White at 80%, gold on hover. Below 1024px they move into a side sheet, larger and uppercase. The logo and wordmark sit at the left; the gold phone button is at the right of the header, or below the links in the sheet.

### Corner doors (signature)
"Bạn hỏi, tiệm trả lời": four doors side by side, two by two on a phone, right after the price board and at the top of `/san-pham`. One link from top to answer: a piece of jewellery cut out on lit cloth, the name in the script, the question people ask at the counter, and the answer in gold, taken from today's price and the pieces in stock. Below it, square buttons lead straight to a part of the corner.
- **Pieces:** two plain rings, a wedding collar with a flower, the front of a fine necklace, its chain fading out above so that the stones can be seen, a child's bangle with bells. Rendered by `scripts/render-goc.cpp` in the light and gold of the rings on the banner, without a background, each on the same square and sized by eye so that none looks smaller. They stay the same whatever the shop posts, and say "Hình minh họa".
- **Cloth:** a glow of Velvet Glow behind gold, of cool violet grey (#4d3a48) behind silver. Hairlines between, no boxes.
- **Answers:** a missing price says to call, an empty corner to ask on Zalo. Never "none".
- **Motion:** they rise once as they scroll in; the piece lifts a little on hover.

### Corner page
The question and answer of the door again under the title, the piece at the right. Then filters, then groups: wedding pieces by kind, jewellery by who wears it. A group is as wide as it has pieces, so that small ones share a row. The savings corner has a sheet of the account book's paper instead: 1, 2, 5 and 10 chỉ, what they cost and what the shop pays today.

### Jeweller's tray (signature)
"Nhiều mẫu để chọn" on the home page (`src/features/home/tray.tsx`): the tray that is laid on the counter, seen from above. The gilt frame of the price board, 18 square photographs sunk into it, six by three (three across on a phone; 12 or 6 when there are fewer pieces, none below 6). One of each kind by turns, so that it never fills with rings alone. It shows how much there is, where the doors above say what people come for. Title, tray and kinds hang on the middle axis. The kinds stand under the tray in one row as wide as it is, with their number of designs, hairlines between (on a phone a list): pointing at one leaves only its pieces lit. Pointing at a piece, or reaching it by keyboard, brings up a closer look beside it, three slots wide and in the same frame, smaller: one photograph large and up to four small ones under it, then name, weight, material, for whom, sizes in stock, stone, code and price. On a touch screen there is no label, a tap opens the piece. The pieces are laid into their slots once as they scroll in. It opens within 700 ms: the other pieces step back, the pen writes the four corners, the photograph opens like an iris from the side of its slot, the facts are laid out after it; then a warm light follows the mouse over the metal. The mouse can go over into it: a small photograph it points at comes up large, and the photographs and "Xem món này" open the piece. Below 1180px the button is left out and the photograph stays square. It covers its neighbours, so it leaves one row of a full tray free to go on from; leaving the tray or Escape closes it. Nothing may cover the photograph (a loupe was tried and taken out). With reduced motion it is simply there.

### Product card
One card for every list: photograph (4:5, featured 3:2), a stock label at its lower left, "Mới về" in gold at its upper right, then name, material, for children the sizes in stock, the weight on a line of its own and larger, and the price. The name is in the text face, bold: names of pieces are looked up. Sold out, the photograph is dimmed and the card goes last. In the shop window (no filter) featured pieces take two of three columns and change sides; once filtered, all cards are equal, four in a row. Two in a row on a phone.

### Filters
Words on hairline rules, one line per question, scrolling sideways on a phone. The chosen word is gold, bold and underlined. They are links, never drop-downs.

### Season banner
The collection of the season: photograph 7fr, name in the script and one sentence on Velvet 5fr. The whole banner is one link.

### Account book
The ledger section is one open book, centred, at most 78rem wide: two equal pages of ivory paper that sink into the spine, gilt page edges below, a soft shadow on the velvet. Invitation left, sample entry right, both centred in height. On paper, text is Velvet Stage wine, rules are Gold Rule, a gain is deep green (#17603a) and the result closes with a double line. It opens flat as it scrolls in. Below 860px the pages lie one above the other.

### Price sheet
On the page of a piece, beside the photograph: a slip of the account book's paper with the price of the whole piece. For gold sold by weight it says "Khoảng" and that it follows today's gold. What of it is labour is never written, there or anywhere a customer can look: the owner does not want it known. Without a price the paper says why, and to ask on Zalo.

### Jewellery tag
In the closing contact section, right half, from 860px up: a paper tag with cut corners and a gold edge, 20rem wide, on a gold thread through an eyelet. It carries the name, the Zalo QR code (`zalo-qr.tsx`, dark wine on paper, always scannable) and one line. It swings out as it scrolls in and rests at -3 degrees. On small screens it is left out, the Zalo button does the same.

### Price board (signature)
A lacquered board seen through the ring, at most 58rem wide, in a gilt frame whose corners are strokes of the same pen as the headings, broad downwards and thin across. Everything hangs on its middle axis: what the shop pays on the left in ivory, the kind of gold, what it asks on the right in gold. Names are set in the text face like the prices, not in the script: they are looked up, not admired. Rows are parted by hairlines that fade towards the frame. A single missing price is a dash; when nothing is posted the table gives way to the names of the kinds of gold and a line asking the visitor to call.

### Section title (signature)
`SectionTitle` (`src/components/brand/section-title.tsx`), the one heading for sections.
- **Letters:** Ivory Enamel with a cast side in darker gold and a soft shadow on the cloth. The initial is Polished Gold at 1.3em, as at the head of a written page. No rim: it would fill the hairlines of the script.
- **Flourish:** below, one stroke of the same pen, at most 26rem wide, that loops around a single brilliant. It is written as the title scrolls in, then the stone is set.
- **On the gold field and on paper** (`onGold`): Wine Enamel, a Wine Line initial and a brown flourish.
- **Motion:** as it scrolls in, the letters rise, the flourish is written, the stone turns into place. With reduced motion, or without view timelines, it simply stands there.

### Banner and ring stage (signature)
A pinned scene, 340svh long, on the home page only.
- **Ground:** wine silk, a shader with clear satin folds that drift; the light follows the pointer, and the cloth is darker behind the name and the text. It fades into the flat velvet gradient, which is also what shows without WebGL.
- **Rings:** a plain polished gold band linked with a slim ring set with stones. The shop's name is engraved inside the plain one, three times around. They rest above the name, sized to the free space between header and name.
- **Column:** the name as a pendant (`name-necklace.ts`), one sentence, the gold Zalo button and a quiet link to today's prices. The page keeps the place for the name and shows it as plain text without WebGL, under a still picture of the rings (`public/home/nhan-doi.webp`) that is fetched only then.
- **Pendant:** "Hồng Hằng" in drawn script, ivory with a gold rim, never the gold of the rings. Small stones in gold collets run along its broad strokes (`name-stones.ts`); the hairlines stay plain, so the name still reads at once. Its outlines come from Great Vibes. The chain is hooked to its first and last stroke and never crosses it.
- **Chain:** one thin gold chain climbs from both ends of the name to the upper corners. It fills the sides with a single line; do not add objects there.
- **Entrance:** once, the necklace is let down and the rings swing in from the right.
- **Scroll:** the column fades, the stone ring slips out, the plain band faces the visitor until its opening frames today's prices, then passes the screen edge. The rings never cover the actions.
- **Still version:** with reduced motion or no scripting, nothing pins and the board follows below.

**The One Focal Point Rule.** The banner has one focal point, the rings. Anything new there has to replace something.

**The Object Rule.** A section that needs a surface gets a real object of a gold shop, drawn at full craft, and each object appears once on a page.

## Do's and Don'ts

### Do:
- **Do** take colors from the theme tokens and keep gold for actions, icons, titles, selling prices and the one gold field.
- **Do** label every stock photograph "Ảnh minh họa" until the owner's own photographs replace it.
- **Do** mark example figures as examples, as the account book does.
- **Do** give every moving effect a still version that shows all the content.
- **Do** draw a new brand icon in the same set: 48 grid, lines through `Nib`, one line plus a lighter one, one gesture that shows what the thing does.
- **Do** open every new section with `SectionTitle`, and pass `onGold` on the gold field and on paper.
- **Do** test display type with stacked accents ("Hồng Hằng") at every width.

### Don't:
- **Don't** put a washed-out stock photograph under a centred headline.
- **Don't** add a third typeface, set anything people look up in the script, or make a heading from plain enlarged text.
- **Don't** use enamel, the golden initial or the flourish on anything but the shop's name and section titles.
- **Don't** round the corners of controls, add box shadows, or put content on generic cards.
- **Don't** let a chain, line or fold run across the shop's name.
- **Don't** change the Zalo number without drawing a new QR code.
- **Don't** apply this theme to the TV board, admin, account or sign-in pages.
- **Don't** repeat the ring stage on other pages; it belongs to the home page.
