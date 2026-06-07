#!/bin/bash
# Servidor Web Portable para Linux - Pupensios Post

DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$DIR/../"

# Validar que exista la carpeta 'out'
if [ ! -d "out" ]; then
  echo "Error: No se encontró la carpeta 'out'."
  exit 1
fi

# Iniciar servidor local usando python3 o python en puerto 3000
if ! lsof -i :3000 >/dev/null 2>&1; then
  cd out
  if command -v python3 >/dev/null 2>&1; then
    python3 -m http.server 3000 > /dev/null 2>&1 &
  elif command -v python >/dev/null 2>&1; then
    python -m SimpleHTTPServer 3000 > /dev/null 2>&1 &
  else
    # Si no hay python, intentamos abrir index.html directamente en el navegador
    xdg-open index.html || sensible-browser index.html
    exit 0
  fi
  sleep 2
fi

# Abrir el navegador
xdg-open "http://localhost:3000" || sensible-browser "http://localhost:3000" || x-www-browser "http://localhost:3000"

exit 0
