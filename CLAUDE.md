# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A Kissflow **custom component** (a React app that runs embedded inside the Kissflow low-code platform). It renders a fully dynamic form for a Kissflow dataform/board/process record by reading the form's configuration at runtime and mapping each field to a React component. The build output is zipped and uploaded into Kissflow as a "Page / React" component (see the `manifest.json` emitted by the Vite plugin in `vite.config.js`).

Because it runs inside Kissflow, the app **only works when hosted in the platform** — `SDKWrapper` (`src/sdk/wrapper.jsx`) gates rendering on `KFSDK.initialize()` succeeding and otherwise shows "Please use this component inside Kissflow." The SDK is exposed globally as `window.kf` once initialized; all hooks read from `window.kf` rather than importing it.

## Commands

```bash
npm run dev      # Vite dev server over HTTPS (needs ./cert/localhost.crt + .key — see below)
npm run build    # Vite build → dist/ (+ manifest.json)
npm run zip      # build then archive dist/ into form-store.zip for upload to Kissflow
npm run preview  # preview the production build
```

There is **no test runner and no lint script** wired up. `.eslintrc.cjs` exists but references a TypeScript parser config that isn't installed; do not assume `eslint` runs cleanly.

### Dev server HTTPS requirement
`vite.config.js` hardcodes `server.https` pointing at `./cert/localhost.crt` and `./cert/localhost.key`. The `cert/` directory is gitignored and not present — `npm run dev` will fail until you create/obtain those local certs. HTTPS is required because the component is loaded cross-origin into Kissflow.

## Architecture

The whole app is driven by one hook and one renderer:

### `useForm(flowType, flowId, instanceId)` — `src/hooks/useForm.js`
The single source of truth. Wraps the Kissflow SDK form API and returns `{ formData, config, errors, loading, isDirty, isNewRecord, updateField, updateFields, getField, getFieldOptions, save, reset, getTable }`. Key behaviors:
- Resolves a **flow instance** (`window.kf.app.getDataform|getBoard|getProcess(flowId)`) and a **form instance** (`flowInstance.initForm(instanceId)`; omit `instanceId` → new record). Both are memoized in refs.
- `config` is the raw `getFormConfiguration()` array. Each entry is a section of `Type: 'Section'` (regular fields) or `Type: 'Model'` (child table). **Field/section properties are PascalCase** (`Id`, `Name`, `Type`, `Widget`, `Required`, `ReadOnly`, `Fields`, `isHidden`). A recent commit migrated these from lowercase — match the PascalCase convention.
- `updateField` calls `formInstance.updateField(...)` then re-reads `toJSON()` and `getValidationErrors()`. The SDK is the validator; invalid values may be rejected by the store.
- `save()` does **not** persist — the SDK auto-saves. `save()` only re-validates and clears the dirty flag (returns `false` if validation errors exist).
- `getTable(tableId)` returns memoized child-table ops (`addRow/addRows/deleteRow/deleteRows/updateRow/getRowField/getSelectedRows`). Every mutation calls the SDK then refreshes `formData` via `toJSON()`. Table rows live in `formData["Table::<tableId>"]`.

> Note: `USEFORM_GUIDE.md` documents an earlier API shape (lowercase config, no table/config returns). The hook's own JSDoc in `src/hooks/useForm.js` is authoritative; treat the guide as historical.

### `DynamicForm` — `src/components/DynamicForm.jsx`
Consumes `useForm`, iterates `config.sections.filter(s => !s.isHidden)`, and renders:
- `Type === 'Section'` → grid of field components.
- `Type === 'Model'` → an editable table with add/delete rows, each cell a `TableFieldCell`.

Local-then-blur editing pattern: a `localState` mirror of `formData` updates on `onChange` (per keystroke) for responsiveness, and `onBlur` calls `updateField`/`updateRow` to push to the SDK. Field components receive `{ field, value, onChange, onBlur, error, disabled, getFieldOptions }`.

The default `flowId`/`formInstanceId` in `DynamicForm` and `src/App.jsx` are hardcoded test values (`Test_All_Fields_A00`, etc.) — these are dev scaffolding, not production config.

### Field component registries (the extension point)
Two parallel registries map a Kissflow field `Type` (+ `Widget`) to a React component:
- **Standalone fields:** `src/components/fields/` with `getFieldComponent(type, widget)` and `fieldTypeMap` in `src/components/fields/index.js`. `DynamicForm` keeps its own `componentMap` of imported names that must stay in sync with what `getFieldComponent` can return.
- **Table cell fields:** `src/components/tablefields/` with `getTableFieldComponent(type, widget)` + `TABLE_FIELD_MAP` in `src/components/tablefields/resolver.js`.

Both resolvers special-case the same things: `Widget === 'Aggregation'` → AggregationField, `Type === 'Reference'`/`Lookup`/`RemoteLookup` → LookupField, `Select` + `Widget === 'Radio'` → Radio. **To add a field type, update both registries** (and the `componentMap` in `DynamicForm.jsx` for the standalone side). Unknown types fall back to TextField.

Select/User/Lookup-style fields fetch their choices lazily via the `getFieldOptions(fieldId, tableId?, rowId?)` prop (backed by `flowInstance.getFieldOptions(...)`); for table cells this is pre-bound to the row in `TableFieldCell`.

### SDK
`@kissflow/lowcode-client-sdk` is the package, but `src/sdk/wrapper.jsx` imports `KFSDK` from a URL (`https://unpkg.com/lowcode-client-sdk@latest/...`) in the committed version. Vendored SDK type defs and worker bundles live in `src/lib/kfsdk/` (and an older copy in `src/lib/kfsdk-old/`) — useful for looking up SDK method signatures (`lowcode.d.ts`, `nocode.d.ts`).

> `src/sdk/wrapper.jsx` is frequently modified locally to import the SDK from a sibling `lcnc-sdk-js` checkout for development against an unreleased SDK. Don't commit that local path — restore the unpkg URL import before committing.

## Conventions
- **JS only, no TypeScript** (`tsx: false` in `components.json`; files are `.jsx`/`.js`). `jsconfig.json`/`vite.config.js` alias `@/` → `src/`.
- **shadcn/ui (new-york style) + Tailwind v4.** Primitives live in `src/components/ui/` (managed by the shadcn CLI via `components.json` — regenerate rather than hand-editing where possible). `cn()` helper in `src/lib/utils.js`. Tailwind is configured through the Vite plugin; there is no `tailwind.config.js`.
- **Prettier** (`.prettierrc`): 4-space indent, single quotes, no semicolons, ES5 trailing commas.
- Field components own their own label/error/required markup; copy an existing field (e.g. `src/components/fields/TextField.jsx`) as the template when adding one.
