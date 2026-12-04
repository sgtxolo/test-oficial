#!/bin/bash
# Uso: bash prompts/herramientas/clave-llenar.sh 5 7 ...  Mete en el esquema clave todo lo que quepa hasta 20 págs (de más a menos contenido).
cd "C:/Users/ruben/Desktop/HTML OFICIAL"
for n in "$@"; do
  for cfg in "1 1" "1 0" "2 1" "2 0"; do
    set -- $cfg; mq=$1; sr=$2
    if [ "$sr" = 1 ]; then export CLAVE_SIN_RECORTE=1; else unset CLAVE_SIN_RECORTE; fi
    CLAVE_MINQ=$mq node prompts/herramientas/clave-v4.js $n > "$TEMP/cl-$n.log" 2>&1 || { echo "T$n ERROR"; break; }
    "C:/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --no-pdf-header-footer --print-to-pdf="$TEMP/cl-$n.pdf" "file:///C:/Users/ruben/Desktop/HTML OFICIAL/repaso-t$n-esquema-clave-nuevo.html" >/dev/null 2>&1
    p=$(py -I -c "import pymupdf,os;print(len(pymupdf.open(os.environ['TEMP']+'/cl-$n.pdf')))")
    [ "$p" -le 20 ] && { echo "T$n $p págs MINQ $mq sinrecorte $sr | $(cut -c1-160 "$TEMP/cl-$n.log")"; break; }
  done
done
echo FIN
