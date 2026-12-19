# -*- coding: utf-8 -*-
"""Genera manual-chimitraductor.pdf a partir de index.html (mismo aspecto que la página)."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

raiz = Path(__file__).resolve().parent.parent
pagina = raiz / "index.html"
salida = raiz / "manual-chimitraductor.pdf"

if not pagina.exists():
    sys.exit("No se encontró index.html en la raíz del repositorio.")

with sync_playwright() as p:
    navegador = p.chromium.launch()
    hoja = navegador.new_page()
    hoja.goto(pagina.as_uri())
    hoja.wait_for_load_state("networkidle")
    hoja.wait_for_timeout(1500)  # deja que carguen las capturas
    hoja.pdf(path=str(salida), prefer_css_page_size=True, print_background=True)
    navegador.close()

print("PDF generado:", salida, salida.stat().st_size, "bytes")
