# T8: cadena completa del esquema clave nuevo (desde repaso-t8-anterior-v1033.html) -> repaso-t8-prueba-esquemas.html
set -e
node prompts/herramientas/clave-v5/t8-base.js
node prompts/herramientas/clave-v5/t8-recorte.js
node prompts/herramientas/clave-v5/t8-resumir.js "$TEMP/faltan8.txt"
node prompts/herramientas/clave-v5/t8-cajas.js
py prompts/herramientas/clave-v5/t8-capturas.py
# después: IN=repaso-t8-prueba-esquemas.html node prompts/herramientas/clave-v5/base-clave.js 8
# y: ESQ4=<volcado del esquema original> TEMA=8 COLORES=1 node prompts/herramientas/clave-v5/literal-gen.js ; leyenda igual que la del T4
