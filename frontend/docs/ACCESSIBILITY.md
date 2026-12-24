# Accessibility Checklist

- **Reduced Motion:** All entrance and floating animations honor `@media (prefers-reduced-motion: reduce)`.
- **Keyboard Support:** Interactive controls use native `<button>`, `<a>`, and `<input>` elements with visible focus states.
- **Modals:** Dialogs use `role="dialog"` and `aria-modal="true"` with accessible close buttons.
- **HTML Escaping:** User-entered text is escaped with `SC.ui.escapeHtml()` before DOM rendering.
