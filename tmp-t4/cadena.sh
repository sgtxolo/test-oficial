#!/bin/bash
# cadena T3 completa desde cero. uso: bash tmp-t4/cadena.sh
cd "/c/Users/ruben/Desktop/HTML OFICIAL"; V=prompts/herramientas/clave-v5
LIMITE=${LIMITE:-64000} node $V/t4-gen.js | tail -3 && node $V/t4-final.js && node $V/t4-publicar.js && node $V/t4-resumen.js "C:/Users/ruben/Desktop/OFICIAL 2026-27/resumenes oficial TENIENTE DE LA FUENTE/TEMA 4 GESTION DE FRONTERAS DE LA U.E.docx" 4 && node $V/t1-resumen-dup.js 4 && node $V/t4-cuadros-plazos.js 4 && node $V/vista-resumen.js 4 && node tmp-t4/vol.js repaso-t4-esquema-clave-nuevo.html 160 tmp-t4/vol.txt
