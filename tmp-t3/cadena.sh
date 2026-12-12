#!/bin/bash
# cadena T3 completa desde cero. uso: bash tmp-t3/cadena.sh
cd "/c/Users/ruben/Desktop/HTML OFICIAL"; V=prompts/herramientas/clave-v5
LIMITE=${LIMITE:-32000} node $V/t3-gen.js | tail -3 && node $V/t3-final.js && node $V/t3-publicar.js && node $V/t3-resumen.js "C:/Users/ruben/Desktop/OFICIAL 2026-27/resumenes oficial TENIENTE DE LA FUENTE/TEMA 3 TRATADOS DE LA UNION EUROPEA.docx" 3 && node $V/t1-resumen-dup.js 3 && node $V/t3-cuadros-plazos.js 3 && node $V/vista-resumen.js 3 && node tmp-t3/vol.js repaso-t3-esquema-clave-nuevo.html 160 tmp-t3/vol.txt
