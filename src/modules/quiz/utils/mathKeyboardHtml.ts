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
};

/**
 * The app already keeps the page above the system bar. Newer Android web views
 * report the bar to the page as well, and MathLive then adds it once more: the
 * keyboard moved up and covered the field.
 */
const withoutSafeArea = (source: string) =>
  source.replace(/env\(safe-area-inset-bottom(?:,\s*0)?\)/g, "0px");

const ENGINE = withoutSafeArea(MATHLIVE_JS);
const STYLES = withoutSafeArea(MATHLIVE_CSS);

/**
 * The formula field and its keyboard. The engine, styles and fonts are all
 * inside the page: it opens without internet and never changes under us, as
 * the unpinned CDN copy did. The engine starts inside the body, because its
 * keyboard attaches to the body right away.
 */
export const buildMathKeyboardHtml = (c: MathKeyboardColors) => `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<script>
  function post(type, value) {
    window.ReactNativeWebView.postMessage(JSON.stringify({ type: type, value: value }));
  }
  window.onerror = function (message) { post("error", String(message)); };
</script>
<style>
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
  }
  math-field {
    display: block; width: 100%; min-height: 48px; padding: 6px 12px;
    font-size: 20px; color: ${c.text}; background: ${c.field};
    border: 1.5px solid ${c.accent}; border-radius: 14px; outline: none;
    --caret-color: ${c.accent};
    --selection-background-color: rgba(31, 92, 245, 0.25);
    --selection-color: ${c.text};
  }
  math-field::part(virtual-keyboard-toggle), math-field::part(menu-toggle) { display: none; }
</style>
</head>
<body>
<script>${ENGINE}</script>
<math-field id="field" math-virtual-keyboard-policy="manual"></math-field>
<script>
  (function () {
    var style = document.createElement("style");
    style.textContent = ${JSON.stringify(STYLES)};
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

    window.openField = function (value) {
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
