const vueJest = require('@vue/vue3-jest')

/**
 * @vue/vue3-jest@29 appends the template render function after the script
 * block's inline source map comment, on the SAME line:
 *
 *   //# sourceMappingURL=data:...base64...}import { openBlock as _openBlock, ... } from "vue";
 *   export function render(...) { ... }
 *
 * The `import` is mid-line (not line-start), so ^-anchored regexes miss it.
 * We convert all remaining ESM syntax to CJS here instead of relying on babel.
 */
function esmToCjs(code) {
  // Named imports anywhere in the code (handles mid-line case after base64 source map)
  code = code.replace(
    /import\s*\{([^}]+)\}\s*from\s*['"]([^'"]+)['"]\s*;?/g,
    (_, imports, mod) => {
      const pairs = imports
        .split(',')
        .map((i) => {
          const parts = i.trim().split(/\s+as\s+/)
          return parts.length === 2
            ? `${parts[0].trim()}: ${parts[1].trim()}`
            : parts[0].trim()
        })
        .join(', ')
      // Prepend newline so this doesn't stay jammed onto the base64 line
      return `\nconst { ${pairs} } = require('${mod}');`
    },
  )

  // Default imports: import Foo from "mod"
  code = code.replace(
    /import\s+(\w+)\s+from\s*['"]([^'"]+)['"]\s*;?/g,
    (_, name, mod) => `\nconst ${name} = require('${mod}');`,
  )

  // Side-effect imports: import "mod"
  code = code.replace(/import\s*['"]([^'"]+)['"]\s*;?/g, (_, mod) => `\nrequire('${mod}');`)

  // export function X(...) — replace with function + CJS export assignment
  code = code.replace(/\bexport\s+function\s+(\w+)/g, (_, name) => {
    // We'll emit a line after the function via a marker, but regex can't match
    // the end of a function body.  Instead wrap as: exports.X = function X
    return `exports.${name} = function ${name}`
  })

  // export const / let / var X = ...
  code = code.replace(/\bexport\s+(const|let|var)\s+(\w+)/g, (_, kw, name) => {
    // declare normally; export via side-effect appended at end
    return `${kw} ${name}`
  })

  // export default expr
  code = code.replace(/\bexport\s+default\s+/g, 'exports.default = ')

  // export { A, B as C }
  code = code.replace(/\bexport\s*\{([^}]+)\}\s*;?/g, (_, list) =>
    list
      .split(',')
      .map((e) => {
        const parts = e.trim().split(/\s+as\s+/)
        const local = parts[0].trim()
        const exported = parts.length === 2 ? parts[1].trim() : local
        return `exports.${exported} = ${local};`
      })
      .join('\n'),
  )

  return code
}

module.exports = {
  process(source, filename, options) {
    const vueResult = vueJest.process(source, filename, options)
    const raw = typeof vueResult === 'string' ? vueResult : vueResult.code

    const code = esmToCjs(raw)

    // vue3-jest outputs render as exports.render — link it to the component.
    const patched = code + '\nif (exports.render) exports.default.render = exports.render;\n'

    return { code: patched }
  },
  getCacheKey(source, filename, options) {
    return vueJest.getCacheKey(source, filename, options)
  },
}
