# What the owning sources require

10 December 2026.

Question: What do the owning primary sources actually require for the criteria a web accessibility audit and a Nielsen heuristic critique cite? Record the normative text, the level (A/AA/AAA) or the heuristic's own definition, and the numeric thresholds.

This note quotes those sources. It does not review the Ultrakrew site and it does not propose design changes.

## Sources opened

- Web Content Accessibility Guidelines (WCAG) 2.2, W3C Recommendation 12 December 2024. This version: <https://www.w3.org/TR/2024/REC-WCAG22-20241212/>. Latest published version: <https://www.w3.org/TR/WCAG22/>. On 10 December 2026 the latest-published URL identified itself as that Recommendation. Direct requests to `w3.org` from this environment received HTTP 403 from Cloudflare; the Recommendation text below was read through a fetch of the TR, then checked against the `WCAG22-20241212` tag of `w3c/wcag` (tag message: "For translations: WCAG 2.2 - 12 December 2024"). Criterion sentences match. Where the TR-to-markdown conversion dropped a level line, the level is the text of `<p class="conformance-level">` in that tag. Fragment ids below are the ids in those source files.
- WCAG 2.2 errata, last modified 3 December 2026: <https://www.w3.org/WAI/WCAG22/errata/>. The page says substantive corrections are not normative until a new Recommendation is published.
- Jakob Nielsen, "10 Usability Heuristics for User Interface Design", Nielsen Norman Group, 24 April 1994, last reviewed 30 January 2024: <https://www.nngroup.com/articles/ten-usability-heuristics/>. The page loaded.
- Media Queries Level 5, W3C Working Draft, 19 February 2026: <https://www.w3.org/TR/mediaqueries-5/#prefers-reduced-motion>. Publication history lists that date as a Working Draft: <https://www.w3.org/standards/history/mediaqueries-5/>.

The 1994 conference paper cited on the Nielsen Norman Group page (Nielsen, "Enhancing the explanatory power of usability heuristics", CHI '94, <https://dl.acm.org/doi/10.1145/191666.191729>) returned HTTP 403. It was not opened. The definitions below are the ones on the Nielsen Norman Group page.

## How WCAG marks a requirement

The normative requirements are the success criteria and the glossary definitions they use. The Recommendation states that introductory material, appendices, sections marked non-normative, diagrams, examples, and notes are informative and do not create requirements that affect a conformance claim. <https://www.w3.org/TR/WCAG22/#interpreting-normative-requirements>

Conformance levels, from the same Recommendation:

- Level A: the web page satisfies all the Level A success criteria, or a conforming alternate version is provided.
- Level AA: the web page satisfies all the Level A and Level AA success criteria, or a Level AA conforming alternate version is provided.
- Level AAA: the web page satisfies all the Level A, Level AA, and Level AAA success criteria, or a Level AAA conforming alternate version is provided.

<https://www.w3.org/TR/WCAG22/#cc1>

A note in that conformance section says it is not recommended that Level AAA conformance be required as a general policy for entire sites, because it is not possible to satisfy all Level AAA success criteria for some content. That note is informative. <https://www.w3.org/TR/WCAG22/#cc1>

WCAG 2.2 includes 2.4.11 Focus Not Obscured (Minimum) and 2.5.8 Target Size (Minimum). The Recommendation lists both among the success criteria new in WCAG 2.2, at Level AA. <https://www.w3.org/TR/WCAG22/#new-features-in-wcag-2-2>

Numbers that appear only inside a note are quoted below as notes. The testable thresholds in the success-criterion statements are the ones outside the notes.

## 1.1.1 Non-text Content

Level A.

> All non-text content that is presented to the user has a text alternative that serves the equivalent purpose, except for the situations listed below.

Exceptions in the same criterion:

- Controls, Input: if non-text content is a control or accepts user input, then it has a name that describes its purpose. The criterion points to Success Criterion 4.1.2 for additional requirements.
- Time-Based Media: text alternatives at least provide descriptive identification of the non-text content.
- Test: if a test or exercise would be invalid if presented in text, text alternatives at least provide descriptive identification.
- Sensory: if the non-text content is primarily intended to create a specific sensory experience, text alternatives at least provide descriptive identification.
- CAPTCHA: text alternatives that identify and describe the purpose are provided, and alternative forms of CAPTCHA using output modes for different types of sensory perception are provided.
- Decoration, Formatting, Invisible: if the non-text content is pure decoration, is used only for visual formatting, or is not presented to users, it is implemented so that it can be ignored by assistive technology.

The criterion states no numeric threshold.

Normative definitions used by the criterion:

- Non-text content: "any content that is not a sequence of characters that can be programmatically determined or where the sequence is not expressing something in human language." <https://www.w3.org/TR/WCAG22/#dfn-non-text-content>
- Text alternative: "Text that is programmatically associated with non-text content or referred to from text that is programmatically associated with non-text content. Programmatically associated text is text whose location can be programmatically determined from the non-text content." <https://www.w3.org/TR/WCAG22/#dfn-text-alternative>
- Pure decoration: "serving only an aesthetic purpose, providing no information, and having no functionality." <https://www.w3.org/TR/WCAG22/#dfn-pure-decoration>

<https://www.w3.org/TR/WCAG22/#non-text-content>

## 1.3.1 Info and Relationships

Level A.

> Information, structure, and relationships conveyed through presentation can be programmatically determined or are available in text.

The criterion states no numeric threshold.

Normative definitions:

- Structure: "The way the parts of a web page are organized in relation to each other; and the way a collection of web pages is organized." <https://www.w3.org/TR/WCAG22/#dfn-structure>
- Relationships: "meaningful associations between distinct pieces of content." <https://www.w3.org/TR/WCAG22/#dfn-relationships>
- Presentation: "rendering of the content in a form to be perceived by users." <https://www.w3.org/TR/WCAG22/#dfn-presentation>
- Programmatically determined: "determined by software from author-supplied data provided in a way that different user agents, including assistive technologies, can extract and present this information to users in different modalities." <https://www.w3.org/TR/WCAG22/#dfn-programmatically-determinable>

<https://www.w3.org/TR/WCAG22/#info-and-relationships>

## 1.4.3 Contrast (Minimum)

Level AA.

> The visual presentation of text and images of text has a contrast ratio of at least 4.5:1, except for the following:

- Large Text: large-scale text and images of large-scale text have a contrast ratio of at least 3:1.
- Incidental: text or images of text that are part of an inactive user interface component, that are pure decoration, that are not visible to anyone, or that are part of a picture that contains significant other visual content, have no contrast requirement.
- Logotypes: text that is part of a logo or brand name has no contrast requirement.

Normative thresholds in the criterion: 4.5:1, and 3:1 for large-scale text and images of large-scale text. <https://www.w3.org/TR/WCAG22/#contrast-minimum>

Contrast ratio, normative definition: "(L1 + 0.05) / (L2 + 0.05), where L1 is the relative luminance of the lighter of the colors, and L2 is the relative luminance of the darker of the colors." A note says contrast ratios can range from 1 to 21 (commonly written 1:1 to 21:1). Notes also say that, for 1.4.3 and 1.4.6, contrast is measured against the specified background in normal usage, and that if no background color is specified, white is assumed. <https://www.w3.org/TR/WCAG22/#dfn-contrast-ratio>

Relative luminance, normative definition for the sRGB colorspace: "L = 0.2126 * R + 0.7152 * G + 0.0722 * B" where, for each of RsRGB, GsRGB, and BsRGB (the 8-bit channel divided by 255): if the sRGB value is less than or equal to 0.04045, the linearized channel is that value divided by 12.92; otherwise it is ((value + 0.055) / 1.055) raised to 2.4. The "^" character is the exponentiation operator. A note says that before May 2021 the cutoff was 0.03928, and that the change has no practical effect on the calculations in the context of these guidelines. <https://www.w3.org/TR/WCAG22/#dfn-relative-luminance>

Large scale (text), normative definition: "with at least 18 point or 14 point bold or font size that would yield equivalent size for Chinese, Japanese and Korean (CJK) fonts." <https://www.w3.org/TR/WCAG22/#dfn-large-scale>

An informative note on that definition says that for many mainstream body text fonts, 14 and 18 point is roughly equivalent to 1.2 and 1.5 em, or to 120% or 150% of the default size for body text, assuming the body font is 100%, and that authors would need to check this for the particular fonts in use. The same note says font size is the size when the content is delivered and does not include resizing that a user may do. The Recommendation does not state a CSS-pixel equivalent of 18 point or 14 point. <https://www.w3.org/TR/WCAG22/#dfn-large-scale>

Text: "sequence of characters that can be programmatically determined, where the sequence is expressing something in human language." <https://www.w3.org/TR/WCAG22/#dfn-text>

Image of text: "text that has been rendered in a non-text form (e.g., an image) in order to achieve a particular visual effect." A note says this does not include text that is part of a picture that contains significant other visual content. <https://www.w3.org/TR/WCAG22/#dfn-images-of-text>

## 1.4.6 Contrast (Enhanced)

Level AAA.

> The visual presentation of text and images of text has a contrast ratio of at least 7:1, except for the following:

- Large Text: large-scale text and images of large-scale text have a contrast ratio of at least 4.5:1.
- Incidental: the same incidental cases as 1.4.3 have no contrast requirement.
- Logotypes: text that is part of a logo or brand name has no contrast requirement.

Normative thresholds in the criterion: 7:1, and 4.5:1 for large-scale text and images of large-scale text. The contrast-ratio, relative-luminance, and large-scale definitions are the same ones cited under 1.4.3. <https://www.w3.org/TR/WCAG22/#contrast-enhanced>

## 1.4.10 Reflow

Level AA.

> Content can be presented without loss of information or functionality, and without requiring scrolling in two dimensions for:

- Vertical scrolling content at a width equivalent to 320 CSS pixels.
- Horizontal scrolling content at a height equivalent to 256 CSS pixels.

Except for parts of the content which require two-dimensional layout for usage or meaning.

Those two lengths are the normative thresholds in the criterion. <https://www.w3.org/TR/WCAG22/#reflow>

An informative note says: "320 CSS pixels is equivalent to a starting viewport width of 1280 CSS pixels wide at 400% zoom. For web content which is designed to scroll horizontally (e.g., with vertical text), 256 CSS pixels is equivalent to a starting viewport height of 1024 CSS pixels at 400% zoom." A second note gives examples of content that requires two-dimensional layout: images required for understanding (such as maps and diagrams), video, games, presentations, data tables (not individual cells), and interfaces where it is necessary to keep toolbars in view while manipulating content. <https://www.w3.org/TR/WCAG22/#reflow>

CSS pixel, normative definition: "visual angle of about 0.0213 degrees." The definition continues: "A CSS pixel is the canonical unit of measure for all lengths and measurements in CSS. This unit is density-independent, and distinct from actual hardware pixels present in a display." It points user agents to the CSS Values and Units Module Level 3 reference pixel. <https://www.w3.org/TR/WCAG22/#dfn-css-pixels>

## 1.4.11 Non-text Contrast

Level AA.

> The visual presentation of the following have a contrast ratio of at least 3:1 against adjacent color(s):

- User Interface Components: visual information required to identify user interface components and states, except for inactive components or where the appearance of the component is determined by the user agent and not modified by the author.
- Graphical Objects: parts of graphics required to understand the content, except when a particular presentation of graphics is essential to the information being conveyed.

Normative threshold in the criterion: 3:1. "Contrast ratio" is the definition cited under 1.4.3. <https://www.w3.org/TR/WCAG22/#non-text-contrast>

State, normative definition: "dynamic property expressing characteristics of a user interface component that may change in response to user action or automated processes." The definition says states do not affect the nature of the component, and lists focus, hover, select, press, check, visited/unvisited, and expand/collapse as examples. <https://www.w3.org/TR/WCAG22/#dfn-states>

Essential: "if removed, would fundamentally change the information or functionality of the content, and information and functionality cannot be achieved in another way that would conform." <https://www.w3.org/TR/WCAG22/#dfn-essential>

## 1.4.12 Text Spacing

Level AA.

> In content implemented using markup languages that support the following text style properties, no loss of content or functionality occurs by setting all of the following and by changing no other style property:

- Line height (line spacing) to at least 1.5 times the font size.
- Spacing following paragraphs to at least 2 times the font size.
- Letter spacing (tracking) to at least 0.12 times the font size.
- Word spacing to at least 0.16 times the font size.

Exception: human languages and scripts that do not make use of one or more of these text style properties in written text can conform using only the properties that exist for that combination of language and script.

Normative multipliers in the criterion: 1.5, 2, 0.12, and 0.16, each times the font size. <https://www.w3.org/TR/WCAG22/#text-spacing>

An informative note says content is not required to use these text spacing values. The requirement is that when a user overrides the authored text spacing, content or functionality is not lost. <https://www.w3.org/TR/WCAG22/#text-spacing>

Style property: "property whose value determines the presentation (e.g. font, color, size, location, padding, volume, synthesized speech prosody) of content elements as they are rendered (e.g. onscreen, via loudspeaker, via braille display) by user agents." The definition distinguishes user-agent default styles, author styles, and user styles. <https://www.w3.org/TR/WCAG22/#dfn-style-properties>

## 2.1.1 Keyboard

Level A.

> All functionality of the content is operable through a keyboard interface without requiring specific timings for individual keystrokes, except where the underlying function requires input that depends on the path of the user's movement and not just the endpoints.

The criterion states no numeric timing. "Specific timings" is not given a number of milliseconds or seconds.

Keyboard interface: "interface used by software to obtain keystroke input." A note says a keyboard interface allows keystroke input even if the native technology does not contain a keyboard. Another note says operation through a keyboard-operated mouse emulator, such as MouseKeys, does not qualify as operation through a keyboard interface, because operation of the program is through its pointing device interface. <https://www.w3.org/TR/WCAG22/#dfn-keyboard-interface>

<https://www.w3.org/TR/WCAG22/#keyboard>

## 2.4.1 Bypass Blocks

Level A.

> A mechanism is available to bypass blocks of content that are repeated on multiple web pages.

The criterion states no numeric threshold. It does not specify a number of repeated blocks, a skip-link length, or a heading level.

Mechanism: "process or technique for achieving a result." A note says the mechanism may be provided in the content, or relied upon from the platform or from user agents, including assistive technologies. Another note says the mechanism needs to meet all success criteria for the conformance level claimed. <https://www.w3.org/TR/WCAG22/#dfn-mechanism>

Web page: "a non-embedded resource obtained from a single URI using HTTP plus any other resources that are used in the rendering or intended to be rendered together with it by a user agent." <https://www.w3.org/TR/WCAG22/#dfn-web-page-s>

<https://www.w3.org/TR/WCAG22/#bypass-blocks>

## 2.4.6 Headings and Labels

Level AA.

> Headings and labels describe topic or purpose.

The criterion states no numeric threshold. It does not require a particular heading level, a particular number of headings, or a particular label length.

Label: "text or other component with a text alternative that is presented to a user to identify a component within web content." A note says a label is presented to all users, whereas the name may be hidden and only exposed by assistive technology, and that in many (but not all) cases the name and the label are the same. Another note says the term is not limited to the HTML `label` element. <https://www.w3.org/TR/WCAG22/#dfn-labels>

<https://www.w3.org/TR/WCAG22/#headings-and-labels>

## 2.4.7 Focus Visible

Level AA.

> Any keyboard operable user interface has a mode of operation where the keyboard focus indicator is visible.

The criterion states no numeric threshold. The focus-indicator definition likewise states no thickness, area, or contrast ratio: "pixels that are changed to visually indicate when a user interface component is in a focused state." <https://www.w3.org/TR/WCAG22/#dfn-focus-indicator>

<https://www.w3.org/TR/WCAG22/#focus-visible>

## 2.2.2 Pause, Stop, Hide

Level A.

> For moving, blinking, scrolling, or auto-updating information, all of the following are true:

- Moving, blinking, scrolling: for any moving, blinking or scrolling information that (1) starts automatically, (2) lasts more than five seconds, and (3) is presented in parallel with other content, there is a mechanism for the user to pause, stop, or hide it unless the movement, blinking, or scrolling is part of an activity where it is essential.
- Auto-updating: for any auto-updating information that (1) starts automatically and (2) is presented in parallel with other content, there is a mechanism for the user to pause, stop, or hide it or to control the frequency of the update unless the auto-updating is part of an activity where it is essential.

Normative duration in the criterion: more than five seconds, and only for the moving, blinking, or scrolling branch. The auto-updating branch states no duration. <https://www.w3.org/TR/WCAG22/#pause-stop-hide>

Blinking: "switch back and forth between two visual states in a way that is meant to draw attention." The definition states no flashes-per-second number. A note points to the separate term "flash" and says something can be large enough and blink brightly enough at the right frequency to also be classified as a flash. <https://www.w3.org/TR/WCAG22/#dfn-blinking>

Paused: "stopped by user request and not resumed until requested by user." <https://www.w3.org/TR/WCAG22/#dfn-pause>

The non-interference conformance requirement says 2.2.2 applies to all content on the page, including content that is not otherwise relied upon to meet conformance, because failure to meet it could interfere with any use of the page. The same list also names 1.4.2 Audio Control, 2.1.2 No Keyboard Trap, and 2.3.1 Three Flashes or Below Threshold. <https://www.w3.org/TR/WCAG22/#cc5>

## 2.3.3 Animation from Interactions

Level AAA.

> Motion animation triggered by interaction can be disabled, unless the animation is essential to the functionality or the information being conveyed.

The criterion states no duration, distance, or pixel threshold. It does not name `prefers-reduced-motion`. <https://www.w3.org/TR/WCAG22/#animation-from-interactions>

Motion animation, in the 12 December 2024 Recommendation: "addition of steps between conditions to create the illusion of movement or to give a sense of a smooth transition." The example in that definition says an element which moves into place or changes size while appearing is animated; an element which appears instantly without transitioning is not using animation; and motion animation does not include changes of color, blurring, or opacity which do not change the perceived size, shape, or position of the element. <https://www.w3.org/TR/WCAG22/#dfn-motion-animation>

The errata page lists a 27 June 2025 item: "In the definition for motion animation, amending the definition to not exclude blurring (#4040)." The fetched errata text does not give the replacement sentence, and it does not label that line substantive or editorial. The page's own rule is that substantive corrections are not normative until a new Recommendation is published. The quote above is the 12 December 2024 Recommendation. <https://www.w3.org/WAI/WCAG22/errata/>

## 2.4.11 Focus Not Obscured (Minimum)

This success criterion is in WCAG 2.2. Level AA. The Recommendation marks it new in 2.2.

> When a user interface component receives keyboard focus, the component is not entirely hidden due to author-created content.

The criterion states no numeric threshold. "Not entirely hidden" is the requirement. It does not state a percentage of the component, a CSS-pixel inset, or a contrast ratio. <https://www.w3.org/TR/WCAG22/#focus-not-obscured-minimum>

Two informative notes: where content in a configurable interface can be repositioned by the user, only the initial positions of user-movable content are considered; content opened by the user may obscure the focused component, and if the user can reveal that component without advancing keyboard focus, it is not considered visually hidden due to author-created content. <https://www.w3.org/TR/WCAG22/#focus-not-obscured-minimum>

User interface component: "a part of the content that is perceived by users as a single control for a distinct function." <https://www.w3.org/TR/WCAG22/#dfn-user-interface-components>

## 2.5.8 Target Size (Minimum)

This success criterion is in WCAG 2.2. Level AA. The Recommendation marks it new in 2.2.

> The size of the target for pointer inputs is at least 24 by 24 CSS pixels, except when:

- Spacing: undersized targets (those less than 24 by 24 CSS pixels) are positioned so that if a 24 CSS pixel diameter circle is centered on the bounding box of each, the circles do not intersect another target or the circle for another undersized target.
- Equivalent: the function can be achieved through a different control on the same page that meets this criterion.
- Inline: the target is in a sentence or its size is otherwise constrained by the line-height of non-target text.
- User Agent Control: the size of the target is determined by the user agent and is not modified by the author.
- Essential: a particular presentation of the target is essential or is legally required for the information being conveyed.

Normative lengths in this criterion: 24 by 24 CSS pixels, and, for the spacing exception, a circle 24 CSS pixels in diameter. <https://www.w3.org/TR/WCAG22/#target-size-minimum>

Target: "region of the display that will accept a pointer action, such as the interactive area of a user interface component." A note says that if two or more targets overlap, the overlapping area should not be included in the measurement of the target size, except when the overlapping targets perform the same action or open the same page. <https://www.w3.org/TR/WCAG22/#dfn-targets>

Minimum bounding box (the term the criterion's "bounding box" link uses): "the smallest enclosing rectangle aligned to the horizontal axis within which all the points of a shape lie. For components which wrap onto multiple lines as part of a sentence or block of text (such as hypertext links), the bounding box is based on how the component would appear on a single line." <https://www.w3.org/TR/WCAG22/#dfn-bounding-boxes>

Pointer input: "input from a device that can target a specific coordinate (or set of coordinates) on a screen, such as a mouse, pen, or touch contact." <https://www.w3.org/TR/WCAG22/#dfn-pointer-inputs>

CSS pixel is the definition cited under 1.4.10. <https://www.w3.org/TR/WCAG22/#dfn-css-pixels>

A different criterion in the same Recommendation, 2.5.5 Target Size (Enhanced), Level AAA, says the size of the target for pointer inputs is at least 44 by 44 CSS pixels, with its own exceptions. That 44-pixel figure is the threshold of 2.5.5, not of 2.5.8. <https://www.w3.org/TR/WCAG22/#target-size-enhanced>

## 4.1.2 Name, Role, Value

Level A.

> For all user interface components (including but not limited to: form elements, links and components generated by scripts), the name and role can be programmatically determined; states, properties, and values that can be set by the user can be programmatically set; and notification of changes to these items is available to user agents, including assistive technologies.

The criterion states no numeric threshold.

A note says this success criterion is primarily for web authors who develop or script their own user interface components, and that standard HTML controls already meet it when used according to specification. <https://www.w3.org/TR/WCAG22/#name-role-value>

Normative definitions:

- Name: "text by which software can identify a component within web content to the user." <https://www.w3.org/TR/WCAG22/#dfn-name>
- Role: "text or number by which software can identify the function of a component within Web content." <https://www.w3.org/TR/WCAG22/#dfn-role>
- Programmatically determined: the definition cited under 1.3.1. <https://www.w3.org/TR/WCAG22/#dfn-programmatically-determinable>
- Programmatically set: "set by software using methods that are supported by user agents, including assistive technologies." <https://www.w3.org/TR/WCAG22/#dfn-programmatically-set>
- User interface component and state: the definitions cited under 2.4.11 and 1.4.11.

## Nielsen's 10 heuristics

The Nielsen Norman Group page defines these as Jakob Nielsen's 10 general principles for interaction design. It says they are called heuristics "because they are broad rules of thumb and not specific usability guidelines." None of the ten short definitions states a conformance level or a numeric threshold. "A reasonable amount of time" in heuristic 1 is not given a number of seconds.

The same page says the article was updated in 2020 with more explanation, examples, and links, and that "we slightly refined the language of the definitions" while "the 10 heuristics themselves have remained relevant and unchanged since 1994." The sentences below are the short definitions on the page that was reviewed 30 January 2024. The page also adds examples, tips, and longer explanations; those are not part of the short definition.

<https://www.nngroup.com/articles/ten-usability-heuristics/>

### 1. Visibility of system status

> The design should always keep users informed about what is going on, through appropriate feedback within a reasonable amount of time.

<https://www.nngroup.com/articles/ten-usability-heuristics/>

### 2. Match between the system and the real world

> The design should speak the users' language. Use words, phrases, and concepts familiar to the user, rather than internal jargon. Follow real-world conventions, making information appear in a natural and logical order.

<https://www.nngroup.com/articles/ten-usability-heuristics/>

### 3. User control and freedom

> Users often perform actions by mistake. They need a clearly marked "emergency exit" to leave the unwanted action without having to go through an extended process.

<https://www.nngroup.com/articles/ten-usability-heuristics/>

### 4. Consistency and standards

> Users should not have to wonder whether different words, situations, or actions mean the same thing. Follow platform and industry conventions.

<https://www.nngroup.com/articles/ten-usability-heuristics/>

### 5. Error prevention

> Good error messages are important, but the best designs carefully prevent problems from occurring in the first place. Either eliminate error-prone conditions, or check for them and present users with a confirmation option before they commit to the action.

<https://www.nngroup.com/articles/ten-usability-heuristics/>

### 6. Recognition rather than recall

> Minimize the user's memory load by making elements, actions, and options visible. The user should not have to remember information from one part of the interface to another. Information required to use the design (e.g. field labels or menu items) should be visible or easily retrievable when needed.

<https://www.nngroup.com/articles/ten-usability-heuristics/>

### 7. Flexibility and efficiency of use

> Shortcuts — hidden from novice users — may speed up the interaction for the expert user so that the design can cater to both inexperienced and experienced users. Allow users to tailor frequent actions.

<https://www.nngroup.com/articles/ten-usability-heuristics/>

### 8. Aesthetic and minimalist design

> Interfaces should not contain information that is irrelevant or rarely needed. Every extra unit of information in an interface competes with the relevant units of information and diminishes their relative visibility.

<https://www.nngroup.com/articles/ten-usability-heuristics/>

### 9. Help users recognize, diagnose, and recover from errors

> Error messages should be expressed in plain language (no error codes), precisely indicate the problem, and constructively suggest a solution.

<https://www.nngroup.com/articles/ten-usability-heuristics/>

### 10. Help and documentation

> It’s best if the system doesn’t need any additional explanation. However, it may be necessary to provide documentation to help users understand how to complete their tasks.

<https://www.nngroup.com/articles/ten-usability-heuristics/>

## prefers-reduced-motion

Media Queries Level 5 is a W3C Working Draft, 19 February 2026, not a W3C Recommendation. Its status section says publication as a Working Draft does not imply endorsement by W3C and its Members, and that it is inappropriate to cite the document as other than a work in progress. <https://www.w3.org/TR/mediaqueries-5/>

Section 12.1 defines the feature. Name: `prefers-reduced-motion`. For: `@media`. Value: `no-preference | reduce`. Type: discrete.

> The prefers-reduced-motion media feature is used to detect if the user has requested the system minimize the amount of non-essential motion it uses.

- `no-preference`: "Indicates that the user has made no preference known to the system. This keyword value evaluates as false in the boolean context."
- `reduce`: "Indicates that user has notified the system that they prefer an interface that removes or replaces the types of motion-based animation that either trigger discomfort for those with vestibular motion sensitivity, or distraction for those with attention deficits."

The feature states no duration, distance, or pixel threshold. <https://www.w3.org/TR/mediaqueries-5/#prefers-reduced-motion>

WCAG 2.3.3, quoted above, does not name this feature. The two texts are separate requirements from separate documents.
