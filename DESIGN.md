---
name: Ultrakrew
description: Stowarzyszenie na wybrzeżu. Kilometry, litry i ludzie w jednym zdaniu.
colors:
  primary: "#6cc6ea"
  primary-text: "#187da7"
  secondary: "#e04a38"
  secondary-strong: "#cf4534"
  heart-blue: "#5cbfe8"
  black: "#060606"
  gray: "#455a64"
  white: "#ffffff"
  sheet: "#ededed"
  line: "#d7e3e8"
  badge: "#cdcdcd"
  badge-training: "#e6ee9c"
  badge-contest: "#ef9a9a"
typography:
  display:
    fontFamily: "Rubik, sans-serif"
    fontSize: "clamp(2rem, 5vw, 3rem)"
    fontWeight: 700
    lineHeight: 1.15
  headline:
    fontFamily: "Rubik, sans-serif"
    fontSize: "clamp(1.7rem, 4vw, 2.6rem)"
    fontWeight: 700
    lineHeight: 1.15
  title:
    fontFamily: "Rubik, sans-serif"
    fontSize: "clamp(1.45rem, 1.1rem + 1.5vw, 1.7rem)"
    fontWeight: 700
    lineHeight: 1.15
  section:
    fontFamily: "Rubik, sans-serif"
    fontSize: "clamp(1.25rem, 2.5vw, 1.7rem)"
    fontWeight: 700
    lineHeight: 1.15
  body:
    fontFamily: "Georgia, 'Times New Roman', serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Rubik, sans-serif"
    fontSize: "1.05rem"
    fontWeight: 700
    lineHeight: 1.15
  home-display:
    fontFamily: "Rubik, sans-serif"
    fontSize: "clamp(2.5rem, 8vw, 6rem)"
    fontWeight: 700
    lineHeight: 1.05
  kicker:
    fontFamily: "Rubik, sans-serif"
    fontSize: "clamp(1.15rem, 2vw, 1.5rem)"
    fontWeight: 400
    lineHeight: 1.15
  counter:
    fontFamily: "Rubik, sans-serif"
    fontSize: "clamp(2.4rem, 5vw, 3.5rem)"
    fontWeight: 700
    lineHeight: 1.1
  counter-label:
    fontFamily: "Rubik, sans-serif"
    fontSize: "clamp(1rem, 2vw, 1.35rem)"
    fontWeight: 700
    lineHeight: 1.15
rounded:
  photo: "0.35rem"
  control: "0.4rem"
  sheet: "0.5rem"
  date: "0.75rem"
  tray: "0.6rem"
  card: "1rem"
  pill: "2rem"
spacing:
  gutter: "1rem"
  page-start: "1.5rem"
  sheet-inline: "clamp(1rem, 3vw, 2.5rem)"
  band-inline: "clamp(1.25rem, 6vw, 6rem)"
  column: "82.5rem"
  reading: "52rem"
  measure: "65ch"
  toc: "16rem"
  column-gap: "2rem"
  card-gap: "1.5rem"
components:
  button-primary:
    backgroundColor: "{colors.primary-text}"
    textColor: "{colors.white}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0.5rem 1rem"
  button-primary-hover:
    backgroundColor: "{colors.black}"
    textColor: "{colors.white}"
    rounded: "{rounded.control}"
    padding: "0.5rem 1rem"
  button-toc:
    backgroundColor: "{colors.white}"
    textColor: "{colors.black}"
    typography: "{typography.label}"
    rounded: "0"
    padding: "0.35rem 0.8rem"
  chip-category:
    backgroundColor: "{colors.badge}"
    textColor: "{colors.black}"
    rounded: "{rounded.sheet}"
    padding: "0.1rem 0.5rem"
  card-support:
    backgroundColor: "{colors.white}"
    textColor: "{colors.black}"
    rounded: "{rounded.card}"
    padding: "0.4rem 1.4rem 1.2rem"
---

# Design System: Ultrakrew

## Overview

**Creative North Star: "The coast passage"**

The site is the public face of a Gdańsk association whose action is one exchange: kilometres along the Polish Baltic shore, litres of blood, and the people who give them. The page should stay legible before it asks for anything. The two-tone heart and the stepped coast map are the identity. Coral and blue sit next to each other the way the heart is drawn.

This file records the dress that is already on the page, including the type roles editors now produce with ordinary Markdown. It does not open a new visual world. Rubik and the uppercase headings are what the current pages use. They are not a new brand law beyond that.

**Key Characteristics:**

- Coral and coast blue, with the heart split between them.
- A red page title, then black text on white.
- Campaign headings stay large. A chapter inside an article stays smaller.
- Body copy is Georgia, about 65 characters wide. Labels and leads are Rubik.
- Documents are headings and lists. The contents list is built by the template.

## Colors

The palette is the heart, the map, and the paper around them.

### Primary

- **Coast blue** (#6cc6ea): The map field, the filled team and support band, and the line under a page sheet. The same blue runs into the group photograph.
- **Coast text** (#187da7): Links in the chrome and the filled button. In article text the link is black.

### Secondary

- **Coral** (#e04a38): The page title and one half of the heart.
- **Coral pressed** (#cf4534): The stronger coral already used beside it.
- **Heart blue** (#5cbfe8): The other half of the heart mark. The map field uses coast blue, not this value.

### Neutral

- **Ink** (#060606): Body text, most headings, and the filled hover of a button.
- **Slate** (#455a64): The contents links and captions.
- **Paper** (#ffffff): The page background.
- **Sheet** (#ededed): The band behind the page and the menu on a narrow screen.
- **Line** (#d7e3e8): Hairline dividers.

### Named Rules

**The One Exchange Rule.** Kilometres, litres, and people stay one sentence. Color does not split them into three campaigns.

## Typography

**Display Font:** Rubik (with sans-serif)
**Body Font:** Georgia (with Times New Roman, serif)
**Label Font:** Rubik (with sans-serif)

**Character:** The title shouts in Rubik. The article reads in Georgia. A lead and a statute paragraph stay small and, where marked quiet, in sentence case.

### Hierarchy

- **Display** (700, clamp(2rem, 5vw, 3rem), 1.15): A page `h1`. Coral, uppercase. It lives in the layout, not in the article. The homepage title is the larger home display, clamp(2.5rem, 8vw, 6rem), line-height 1.05.
- **Kicker** (400, clamp(1.15rem, 2vw, 1.5rem), 1.15): The homepage slogan above the title. Uppercase Rubik.
- **Counter** (700, clamp(2.4rem, 5vw, 3.5rem), 1.1): The three homepage totals, in coral. The label under each is Rubik 700, clamp(1rem, 2vw, 1.35rem), uppercase.
- **Headline** (700, clamp(1.7rem, 4vw, 2.6rem), 1.15): A campaign `h2` in the homepage story, and the team title. Uppercase. Not the size of a chapter inside a document.
- **Title** (700, clamp(1.45rem, 1.1rem + 1.5vw, 1.7rem), 1.15): A prose `h2` (`##` in the editor). A chapter of a statute, a regulation, or an ordinary page. Uppercase. The floor stays a step above the body on a phone.
- **Section** (700, clamp(1.25rem, 2.5vw, 1.7rem), 1.15): An `h3` outside the article, such as a homepage story section. Uppercase. Inside an article the same level is the 1.15rem label.
- **Body** (400, 1.125rem, 1.5): Paragraphs and lists. Maximum about 65ch.
- **Label** (700, 1.05rem, 1.15): A prose `h4` (`####`), a statute `h3` (`###` on a legal page), a contents group label, and a post lead. Sentence case, black. An ordinary `h3` (`###` outside a legal page) is the 1.15rem uppercase label, one step larger.

### Named Rules

**The Editor Role Rule.** An editor uses headings, lists, links, and emphasis. The page CSS assigns the sizes above. The article does not carry presentation classes.

**The Lead Rule.** The opening sentence of an older post is the `lead` field. It is Rubik, 1.05rem, bold, with line-height 1.45. Its width is the article column, 36.5rem, because 65ch of Rubik is wider than 65ch of the body face. It is not a heading, so the outline does not skip.

## Layout

The page column is at most 82.5rem. The gutter is 1rem from the viewport until that column is centered; the same edge holds the logo, the footer, the blog title, a post, and the 404. A page title starts 1.5rem under the header. Blog cards share the title's left edge and leave 1.5rem between columns. A page sheet keeps its frame on the column edge and insets the text with clamp(1rem, 3vw, 2.5rem). The campaign band and the partner block inset their contents with clamp(1.25rem, 6vw, 6rem). A post column is 52rem. These sizes are the spacing variables on `:root`.

On a wide window up to 900px tall, the homepage title caps at 4.85rem and the route map clips the empty sea under the runner. The three coral counters stay one row, and their labels sit in that first screen. Taller windows keep the 6rem title and the full map.

A legal document is a row: a 16rem contents list, a 2rem gap, then the article at about 65ch. The list sticks under the header and scrolls inside that column when the paragraphs outrun the screen. Below 800px the row stacks, the list hides, and a "Spis treści" button stays under the header. The opened list scrolls inside its panel and closes when a link is chosen.

Depth 2 of that list links each `h2`. Depth 3, used on the statute and the GoKrew page, prints each `h2` as a label and links the `h3` paragraphs under it. "Do góry" is the first link and points at the article.

A nested ordered list is lower-alpha. A list inside that one is lower-roman, so the third level is not another a, b, c. The regulation's numbered points are real lists.

## Elevation & Depth

The page is flat. Depth comes from the sheet band, the coral title, and the blue field behind the map and the group photograph. There is no shadow vocabulary.

## Shapes

Corners are small and functional. Buttons use 0.4rem. Photographs in the article use 0.35rem. The route-date badge uses 0.75rem. The gallery tray uses 0.6rem. Support cards and the route counters use 1rem. Category filters are pills. The pager's current page is a circle. The contents button on a narrow screen is square to the border.

## Components

### Buttons

- **Shape:** 0.4rem radius, Rubik, no border.
- **Primary:** Coast-text fill, white label, padding 0.5rem 1rem.
- **Hover / Focus:** Fill becomes ink. Focus is a 2px coast-text outline, 3px outside the control.
- **Contents:** On a narrow legal page only. White fill, ink label, 1px coast-blue border, no radius. The label is the words "Spis treści".

### Chips

- **Style:** Uppercase Rubik, 0.75rem, ink on a gray chip. Training is yellow-green, contest is red.
- **State:** A filter chip gains an ink fill and white text when it is the current archive.

### Cards / Containers

- **Corner Style:** 1rem on a support card. The page sheet closes with a 0.5rem bottom radius and a coast-blue border.
- **Background:** White card on the blue support band. The sheet behind a page is gray.
- **Shadow Strategy:** None.
- **Border:** The page sheet is 2px coast blue. The support card has no border.
- **Internal Padding:** Support card 0.4rem 1.4rem 1.2rem. Page sheet sides use the sheet inset, 1rem up to 2.5rem. The sheet's top padding is the page start, 1.5rem.

### Navigation

The header is ink with white links on a wide screen. Below 800px a button opens a sheet-colored menu. The footer is Rubik, 0.8rem, with a coast-text heading.

### Article

An editor writes `##` for a chapter, `###` for a section or a statute paragraph, `####` for a quiet label, and nested numbers for lettered clauses. The template adds the contents list and the heading anchors. A post lead is a field, drawn once above the body. When that sentence is also the first paragraph because it contains a link, the paragraph keeps the link and the lead style, and the field is not drawn a second time.

## Do's and Don'ts

### Do:

- **Do** keep the page title in the layout and start the article at `##`.
- **Do** use a real list for numbered clauses. Nested lists become a, b, c.
- **Do** leave the contents list to the template.
- **Do** keep the heart's coral and blue, and the coast map, as they are drawn.

### Don't:

- **Don't** put `wp-block` classes, inline flex, or a hand-built contents tree in the article.
- **Don't** make a lead or a "§" line a skipped heading level. A statute paragraph is `###`. A quiet label is `####`.
- **Don't** restyle the homepage story headings with the chapter size. Those stay the large campaign heading.
- **Don't** invent a donation button, a second map, or a new accent. “Kopiuj” stays.
