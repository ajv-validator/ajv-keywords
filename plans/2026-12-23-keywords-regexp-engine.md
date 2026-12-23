# Configured RegExp engine in regexp and patternRequired

## Problem

With Ajv option `code.regExp`, such as `new Ajv({code: {regExp: RE2}})`, the patterns of the Ajv
keywords `pattern` and `patternProperties` are built with the configured engine
(ajv lib/vocabularies/code.ts, `usePattern`). The patterns of the keywords `regexp` and
`patternRequired` are built with `new RegExp`, at compilation and in standalone code, whatever engine
is configured (src/definitions/\_util.ts, `usePattern`).

## Change

| File | Change |
|---|---|
| src/definitions/\_util.ts | `usePattern`: the pattern is built with `opts.code.regExp` and the flags of the keyword; in generated code, `new RegExp` for the default engine, otherwise the engine through `useFunc`, as in Ajv core |
| spec/regexp_engine.spec.ts | the calls of a stub engine, recorded for both keywords at compilation and in standalone code |
| README.md | `regexp` and `patternRequired`: patterns are built with the engine of `code.regExp` |

With the default engine, the generated code is unchanged. `opts.code.regExp` was added in Ajv 8.8.0,
`useFunc` before it; the peer dependency range is `^8.8.2`.

```mermaid
flowchart LR
  kwd["regexp: pattern, flags<br>patternRequired: pattern, flag of unicodeRegExp"] --> use[usePattern]
  use -- "compilation" --> engine["opts.code.regExp(pattern, flags)"]
  use -- "generated code" --> code{"regExp.code"}
  code -- "new RegExp" --> native["new RegExp(pattern, flags)"]
  code -- "other" --> func["useFunc(gen, regExp)(pattern, flags)"]
```
