# Colour

<!-- description: A CSS colour: shown as a swatch with its code, picked from a colour input -->

A `color` field holds a CSS colour such as `#364fc7`. Tables show a swatch and the code, forms edit it with Mantine's `ColorInput`, and a form refuses a value the browser doesn't read as a colour.

```tsx
const fields = [{ name: "brandColor", label: "Brand colour", type: "color" }];
```
