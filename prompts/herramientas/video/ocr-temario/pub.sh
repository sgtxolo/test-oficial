#!/bin/bash
# Uso: bash pub.sh 1d  (lote-t1d.json ya hecho con bl.js) -> inserta, enlaza esquema y subrayado
cd "/c/Users/ruben/Desktop/HTML OFICIAL"
for n in "$@"; do cp prompts/herramientas/video/ocr-temario/lote-t$n.json prompts/herramientas/oficiales-seras-03-12-t$n.json; node prompts/herramientas/oficiales-seras-03-12.js prompts/herramientas/oficiales-seras-03-12-t$n.json | tail -2; done
node prompts/herramientas/enlazar-esquema-03-12.js; node prompts/herramientas/enlazar-subrayado-03-12.js | tr '\n' ' '
