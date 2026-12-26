// TypeDoc 0.28 still calls Minimatch.matchOne on each compiled row when
// deciding whether to recurse into a directory. Minimatch 11 removes that
// private API. Its public partial matcher checks every row, so perform the
// equivalent any-row test once, with negation disabled for traversal.
// Scope this compatibility shim to the documentation subprocess only.
import { Minimatch } from 'minimatch';

if (typeof Minimatch.prototype.matchOne !== 'function') {
  Object.defineProperty(Minimatch.prototype, 'matchOne', {
    configurable: true,
    value(parts, row, partial) {
      if (partial !== true) throw new Error('Unexpected TypeDoc glob match');
      if (row !== this.set[0]) return false;
      const matcher = new Minimatch(this.pattern, { ...this.options, flipNegate: true });
      return matcher.match(parts.join('/'), true);
    },
  });
}
