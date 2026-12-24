import {
  MATHLIVE_CSS,
  MATHLIVE_JS,
} from "@/src/assets/mathlive/mathliveAssets";

export type MathKeyboardColors = {
  bg: string;
  field: string;
  border: string;
  text: string;
  accent: string;
  key: string;
  /** Text on the accent color: a pressed key. */
  onAccent: string;
  isDark: boolean;
};

/** Half a megabyte of styles and fonts: escaped once, not on every theme. */
let stylesLiteral: string | null = null;
const getStylesLiteral = () => (stylesLiteral ??= JSON.stringify(MATHLIVE_CSS));

/**
 * The formula field and its keyboard. The engine, styles and fonts are all
 * inside the page: it opens without internet and never changes under us, as
 * the unpinned CDN copy did. MathLive's own colors are made for a white page, so
 * every one it can draw is set here: without that, the group around the caret
 * became a white block in dark mode. The engine starts inside the body, because its
 * keyboard attaches to the body right away.
 */
export const buildMathKeyboardHtml = (c: MathKeyboardColors) => `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<script>
  function post(type, value) {
    window.ReactNativeWebView.postMessage(JSON.stringify({ type: type, value: value, session: window.session }));
  }
  window.onerror = function (message) { post("error", String(message)); };
</script>
<style>
  :root { color-scheme: ${c.isDark ? "dark" : "light"}; }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { height: 100%; overflow: hidden; background: ${c.bg}; }
  body {
    padding: 4px 12px 0;
    -webkit-user-select: none; user-select: none;
    --keyboard-background: ${c.bg};
    --keyboard-toolbar-background: ${c.bg};
    --keyboard-toolbar-text: ${c.text};
    --keyboard-toolbar-text-active: ${c.accent};
    --keyboard-accent-color: ${c.accent};
    --keycap-background: ${c.key};
    --keycap-background-hover: ${c.key};
    --keycap-text: ${c.text};
    --keycap-secondary-background: ${c.field};
    --keycap-secondary-background-hover: ${c.field};
    --keycap-secondary-text: ${c.text};
    --keycap-border: transparent;
    --keycap-border-bottom: ${c.border};
    --keycap-secondary-border: transparent;
    --keycap-secondary-border-bottom: ${c.border};
    --keyboard-border: transparent;
    --keycap-text-active: ${c.onAccent};
    --keycap-text-pressed: ${c.onAccent};
    --keycap-primary-text: ${c.onAccent};
    --keycap-primary-background-hover: ${c.accent};
    --variant-panel-background: ${c.key};
  }
  math-field {
    display: block; width: 100%; min-height: 48px; padding: 6px 12px;
    font-size: 20px; color: ${c.text}; background: ${c.field};
    border: 1.5px solid ${c.accent}; border-radius: 14px; outline: none;
    --caret-color: ${c.accent};
    --selection-background-color: ${c.accent}40;
    --contains-highlight-background-color: ${c.accent}24;
    --placeholder-color: ${c.text};
    --placeholder-opacity: 0.55;
    --smart-fence-color: ${c.text};
    --latex-color: ${c.accent};
    --composition-background-color: ${c.accent}24;
    --composition-text-color: ${c.text};
    --selection-color: ${c.text};
  }
  /* The hidden element that takes the typing must never show its own caret. */
  math-field::part(keyboard-sink) { color: transparent; caret-color: transparent; background: transparent; }
  math-field::part(virtual-keyboard-toggle), math-field::part(menu-toggle) { display: none; }
</style>
</head>
<body>
<script>${MATHLIVE_JS}</script>
<math-field id="field" math-virtual-keyboard-policy="manual"></math-field>
<script>
  (function () {
    var style = document.createElement("style");
    style.textContent = ${getStylesLiteral()};
    document.head.appendChild(style);
    // Fonts are in the styles above and sounds are off: nothing to download.
    var Field = window.MathfieldElement;
    if (Field) { Field.fontsDirectory = null; Field.soundsDirectory = null; }

    var field = document.getElementById("field");
    field.smartFence = true;

    var isOpen = false;
    var lastValue = "";
    function sendValue() {
      var value = field.getValue();
      if (!isOpen || value === lastValue) return;
      lastValue = value;
      post("input", value);
    }
    function keepFocus() { if (isOpen && !field.hasFocus()) field.focus(); }

    window.openField = function (value, session) {
      window.session = session;
      // A field that still believes it has the focus ignores focus().
      field.blur();
      field.setValue(value, { silenceNotifications: true });
      isOpen = true;
      lastValue = field.getValue();
      field.focus();
      window.mathVirtualKeyboard.show({ animate: false });
      field.executeCommand("moveToMathfieldEnd");
    };
    window.closeField = function () { sendValue(); isOpen = false; field.blur(); };

    // The keys reach the field as window messages, and it listens to them only
    // while it has the focus. iOS moves the focus away when a key is tapped, so
    // the first key worked and the others were lost. Here every key goes
    // straight to the field, and its own listener never sees the message.
    window.addEventListener("message", function (event) {
      var data = event.data;
      if (!data || data.action !== "execute-command" || !data.command) return;
      event.stopImmediatePropagation();
      if (!isOpen) return;
      field.executeCommand(data.command);
      sendValue();
      keepFocus();
    }, true);
    // Tapping a key must not take the focus, and the caret, from the field.
    document.addEventListener("mousedown", function (event) {
      var target = event.target;
      if (target && target.closest && target.closest(".ML__keyboard")) event.preventDefault();
    }, true);

    field.addEventListener("input", sendValue);
    field.addEventListener("change", sendValue);
    field.addEventListener("keydown", function (event) {
      if (event.key === "Enter") post("enter");
    });
    customElements.whenDefined("math-field").then(function () {
      window.mathVirtualKeyboard.show({ animate: false });
      requestAnimationFrame(function () { post("ready"); });
    });
  })();
</script>
</body>
</html>`;
