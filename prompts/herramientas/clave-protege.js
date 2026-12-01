/* Protege los esquemas clave NUEVOS (01/12/2026; marcas + banco oficial, con narrador): las herramientas antiguas lo cargan al empezar.
   Si una intenta sobrescribir repaso-tN-esquema-clave-nuevo.html o clave-tests/tN-esq.js de un tema ya rehecho, esa escritura se omite
   (el resto de la herramienta sigue). Para actualizar esos temas: node prompts/herramientas/mapa-preguntas.js && node prompts/herramientas/clave-v4.js N
   (T12: clave-v3-t12.js). */
const fs = require("fs"), path = require("path");
const RAIZ = path.resolve(__dirname, "..", "..");
const original = fs.writeFileSync;
fs.writeFileSync = function (destino, ...resto) {
  const m = String(destino).replace(/\\/g, "/").match(/(?:repaso-t(\d+)-esquema-clave-nuevo\.html|clave-tests\/t(\d+)-esq\.js)$/);
  if (m) {
    const n = m[1] || m[2], pagina = path.join(RAIZ, "repaso-t" + n + "-esquema-clave-nuevo.html");
    if (fs.existsSync(pagina) && fs.readFileSync(pagina, "utf8").includes("clave-voz.js")) {
      console.log("[protegido] T" + n + ": esquema clave nuevo, no se sobrescribe " + path.basename(String(destino)) + " → usar clave-v4.js " + n);
      return;
    }
  }
  return original.call(fs, destino, ...resto);
};
