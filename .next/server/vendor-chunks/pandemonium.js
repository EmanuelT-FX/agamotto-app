/*
 * ATTENTION: An "eval-source-map" devtool has been used.
 * This devtool is neither made for production nor for readable output files.
 * It uses "eval()" calls to create a separate source file with attached SourceMaps in the browser devtools.
 * If you are trying to read the output file, select a different devtool (https://webpack.js.org/configuration/devtool/)
 * or disable the default devtool with "devtool: false".
 * If you are looking for production-ready output files, see mode: "production" (https://webpack.js.org/configuration/mode/).
 */
exports.id = "vendor-chunks/pandemonium";
exports.ids = ["vendor-chunks/pandemonium"];
exports.modules = {

/***/ "(ssr)/./node_modules/pandemonium/random-index.js":
/*!**************************************************!*\
  !*** ./node_modules/pandemonium/random-index.js ***!
  \**************************************************/
/***/ ((module) => {

eval("/**\n * Pandemonium Random Index\n * =========================\n *\n * Random index function.\n */\n\n/**\n * Creating a function returning a random index from the given array.\n *\n * @param  {function} rng - RNG function returning uniform random.\n * @return {function}     - The created function.\n */\nfunction createRandomIndex(rng) {\n  /**\n   * Random function.\n   *\n   * @param  {array|number}  array - Target array or length of the array.\n   * @return {number}\n   */\n  return function (length) {\n    if (typeof length !== 'number') length = length.length;\n\n    return Math.floor(rng() * length);\n  };\n}\n\n/**\n * Default random index using `Math.random`.\n */\nvar randomIndex = createRandomIndex(Math.random);\n\n/**\n * Exporting.\n */\nrandomIndex.createRandomIndex = createRandomIndex;\nmodule.exports = randomIndex;\n//# sourceURL=[module]\n//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiKHNzcikvLi9ub2RlX21vZHVsZXMvcGFuZGVtb25pdW0vcmFuZG9tLWluZGV4LmpzIiwibWFwcGluZ3MiOiJBQUFBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTs7QUFFQTtBQUNBO0FBQ0E7QUFDQSxZQUFZLFVBQVU7QUFDdEIsWUFBWSxjQUFjO0FBQzFCO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQSxjQUFjLGVBQWU7QUFDN0IsY0FBYztBQUNkO0FBQ0E7QUFDQTs7QUFFQTtBQUNBO0FBQ0E7O0FBRUE7QUFDQTtBQUNBO0FBQ0E7O0FBRUE7QUFDQTtBQUNBO0FBQ0E7QUFDQSIsInNvdXJjZXMiOlsid2VicGFjazovL2FnYW1vdHRvLWFwcC8uL25vZGVfbW9kdWxlcy9wYW5kZW1vbml1bS9yYW5kb20taW5kZXguanM/ZDRiOSJdLCJzb3VyY2VzQ29udGVudCI6WyIvKipcbiAqIFBhbmRlbW9uaXVtIFJhbmRvbSBJbmRleFxuICogPT09PT09PT09PT09PT09PT09PT09PT09PVxuICpcbiAqIFJhbmRvbSBpbmRleCBmdW5jdGlvbi5cbiAqL1xuXG4vKipcbiAqIENyZWF0aW5nIGEgZnVuY3Rpb24gcmV0dXJuaW5nIGEgcmFuZG9tIGluZGV4IGZyb20gdGhlIGdpdmVuIGFycmF5LlxuICpcbiAqIEBwYXJhbSAge2Z1bmN0aW9ufSBybmcgLSBSTkcgZnVuY3Rpb24gcmV0dXJuaW5nIHVuaWZvcm0gcmFuZG9tLlxuICogQHJldHVybiB7ZnVuY3Rpb259ICAgICAtIFRoZSBjcmVhdGVkIGZ1bmN0aW9uLlxuICovXG5mdW5jdGlvbiBjcmVhdGVSYW5kb21JbmRleChybmcpIHtcbiAgLyoqXG4gICAqIFJhbmRvbSBmdW5jdGlvbi5cbiAgICpcbiAgICogQHBhcmFtICB7YXJyYXl8bnVtYmVyfSAgYXJyYXkgLSBUYXJnZXQgYXJyYXkgb3IgbGVuZ3RoIG9mIHRoZSBhcnJheS5cbiAgICogQHJldHVybiB7bnVtYmVyfVxuICAgKi9cbiAgcmV0dXJuIGZ1bmN0aW9uIChsZW5ndGgpIHtcbiAgICBpZiAodHlwZW9mIGxlbmd0aCAhPT0gJ251bWJlcicpIGxlbmd0aCA9IGxlbmd0aC5sZW5ndGg7XG5cbiAgICByZXR1cm4gTWF0aC5mbG9vcihybmcoKSAqIGxlbmd0aCk7XG4gIH07XG59XG5cbi8qKlxuICogRGVmYXVsdCByYW5kb20gaW5kZXggdXNpbmcgYE1hdGgucmFuZG9tYC5cbiAqL1xudmFyIHJhbmRvbUluZGV4ID0gY3JlYXRlUmFuZG9tSW5kZXgoTWF0aC5yYW5kb20pO1xuXG4vKipcbiAqIEV4cG9ydGluZy5cbiAqL1xucmFuZG9tSW5kZXguY3JlYXRlUmFuZG9tSW5kZXggPSBjcmVhdGVSYW5kb21JbmRleDtcbm1vZHVsZS5leHBvcnRzID0gcmFuZG9tSW5kZXg7XG4iXSwibmFtZXMiOltdLCJzb3VyY2VSb290IjoiIn0=\n//# sourceURL=webpack-internal:///(ssr)/./node_modules/pandemonium/random-index.js\n");

/***/ })

};
;