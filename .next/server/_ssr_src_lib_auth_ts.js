"use strict";
/*
 * ATTENTION: An "eval-source-map" devtool has been used.
 * This devtool is neither made for production nor for readable output files.
 * It uses "eval()" calls to create a separate source file with attached SourceMaps in the browser devtools.
 * If you are trying to read the output file, select a different devtool (https://webpack.js.org/configuration/devtool/)
 * or disable the default devtool with "devtool: false".
 * If you are looking for production-ready output files, see mode: "production" (https://webpack.js.org/configuration/mode/).
 */
exports.id = "_ssr_src_lib_auth_ts";
exports.ids = ["_ssr_src_lib_auth_ts"];
exports.modules = {

/***/ "(ssr)/./src/lib/auth.ts":
/*!*************************!*\
  !*** ./src/lib/auth.ts ***!
  \*************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

eval("__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   getAccessToken: () => (/* binding */ getAccessToken)\n/* harmony export */ });\n/**\n * Obtiene el token JWT de la sesión actual para enviar a la API.\n * Retorna null si auth no está configurado o no hay sesión.\n */ async function getAccessToken() {\n    const url = \"https://vvyqhwjfexrbcfwuswka.supabase.co\";\n    const key = \"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ2eXFod2pmZXhyYmNmd3Vzd2thIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAwNDAzOTUsImV4cCI6MjA4NTYxNjM5NX0.d9lbMj5YjRpGBvbGvrgAM3kZgmY0-1EUXwWJntIJfbs\";\n    if (!url || !key) return null;\n    try {\n        const { createClient } = await Promise.resolve(/*! import() */).then(__webpack_require__.bind(__webpack_require__, /*! @/lib/supabase/client */ \"(ssr)/./src/lib/supabase/client.ts\"));\n        const supabase = createClient();\n        const { data } = await supabase.auth.getSession();\n        return data.session?.access_token ?? null;\n    } catch  {\n        return null;\n    }\n}\n//# sourceURL=[module]\n//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiKHNzcikvLi9zcmMvbGliL2F1dGgudHMiLCJtYXBwaW5ncyI6Ijs7OztBQUFBOzs7Q0FHQyxHQUNNLGVBQWVBO0lBQ3BCLE1BQU1DLE1BQU1DLDBDQUFvQztJQUNoRCxNQUFNRyxNQUFNSCxrTkFBZ0Q7SUFDNUQsSUFBSSxDQUFDRCxPQUFPLENBQUNJLEtBQUssT0FBTztJQUN6QixJQUFJO1FBQ0YsTUFBTSxFQUFFRSxZQUFZLEVBQUUsR0FBRyxNQUFNLHVKQUErQjtRQUM5RCxNQUFNQyxXQUFXRDtRQUNqQixNQUFNLEVBQUVFLElBQUksRUFBRSxHQUFHLE1BQU1ELFNBQVNFLElBQUksQ0FBQ0MsVUFBVTtRQUMvQyxPQUFPRixLQUFLRyxPQUFPLEVBQUVDLGdCQUFnQjtJQUN2QyxFQUFFLE9BQU07UUFDTixPQUFPO0lBQ1Q7QUFDRiIsInNvdXJjZXMiOlsid2VicGFjazovL2FnYW1vdHRvLWFwcC8uL3NyYy9saWIvYXV0aC50cz82NjkyIl0sInNvdXJjZXNDb250ZW50IjpbIi8qKlxuICogT2J0aWVuZSBlbCB0b2tlbiBKV1QgZGUgbGEgc2VzacOzbiBhY3R1YWwgcGFyYSBlbnZpYXIgYSBsYSBBUEkuXG4gKiBSZXRvcm5hIG51bGwgc2kgYXV0aCBubyBlc3TDoSBjb25maWd1cmFkbyBvIG5vIGhheSBzZXNpw7NuLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZ2V0QWNjZXNzVG9rZW4oKTogUHJvbWlzZTxzdHJpbmcgfCBudWxsPiB7XG4gIGNvbnN0IHVybCA9IHByb2Nlc3MuZW52Lk5FWFRfUFVCTElDX1NVUEFCQVNFX1VSTDtcbiAgY29uc3Qga2V5ID0gcHJvY2Vzcy5lbnYuTkVYVF9QVUJMSUNfU1VQQUJBU0VfUFVCTElTSEFCTEVfS0VZO1xuICBpZiAoIXVybCB8fCAha2V5KSByZXR1cm4gbnVsbDtcbiAgdHJ5IHtcbiAgICBjb25zdCB7IGNyZWF0ZUNsaWVudCB9ID0gYXdhaXQgaW1wb3J0KFwiQC9saWIvc3VwYWJhc2UvY2xpZW50XCIpO1xuICAgIGNvbnN0IHN1cGFiYXNlID0gY3JlYXRlQ2xpZW50KCk7XG4gICAgY29uc3QgeyBkYXRhIH0gPSBhd2FpdCBzdXBhYmFzZS5hdXRoLmdldFNlc3Npb24oKTtcbiAgICByZXR1cm4gZGF0YS5zZXNzaW9uPy5hY2Nlc3NfdG9rZW4gPz8gbnVsbDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIG51bGw7XG4gIH1cbn1cbiJdLCJuYW1lcyI6WyJnZXRBY2Nlc3NUb2tlbiIsInVybCIsInByb2Nlc3MiLCJlbnYiLCJORVhUX1BVQkxJQ19TVVBBQkFTRV9VUkwiLCJrZXkiLCJORVhUX1BVQkxJQ19TVVBBQkFTRV9QVUJMSVNIQUJMRV9LRVkiLCJjcmVhdGVDbGllbnQiLCJzdXBhYmFzZSIsImRhdGEiLCJhdXRoIiwiZ2V0U2Vzc2lvbiIsInNlc3Npb24iLCJhY2Nlc3NfdG9rZW4iXSwic291cmNlUm9vdCI6IiJ9\n//# sourceURL=webpack-internal:///(ssr)/./src/lib/auth.ts\n");

/***/ })

};
;