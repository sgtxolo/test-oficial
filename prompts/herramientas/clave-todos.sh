#!/bin/bash
# Uso: bash prompts/herramientas/clave-todos.sh 1 4 5 ...   Genera el esquema clave de cada tema y sube el filtro de preguntas (CLAVE_MINQ) hasta que cabe en 20 págs.
cd "C:/Users/ruben/Desktop/HTML OFICIAL"
for n in "$@"; do
  for mq in 2 3 4 5 6 8 10; do
    CLAVE_MINQ=$mq node prompts/herramientas/clave-v4.js $n > "$TEMP/cv4-$n.log" 2>&1 || { echo "T$n ERROR: $(tail -2 "$TEMP/cv4-$n.log" | head -c 300)"; break; }
    "C:/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --no-pdf-header-footer --print-to-pdf="$TEMP/cv4-$n.pdf" "file:///C:/Users/ruben/Desktop/HTML OFICIAL/repaso-t$n-esquema-clave-nuevo.html" >/dev/null 2>&1
    p=$(py -I -c "import pymupdf,os;print(len(pymupdf.open(os.environ['TEMP']+'/cv4-$n.pdf')))")
    echo "T$n MINQ $mq: $p págs"
    [ "$p" -le 20 ] && { echo "T$n OK $p págs MINQ $mq | $(cut -c1-200 "$TEMP/cv4-$n.log")"; break; }
  done
done
echo FIN
