# -*- coding: utf-8 -*-
"""Ganchos do behave: o que acontece antes e depois dos testes.

- before_all:       lê as configurações (endereço do site, modo sem janela).
- before_scenario:  abre um Chrome NOVO para cada cenário (testes independentes).
- after_scenario:   tira uma captura de tela (evidência) e fecha o Chrome.
"""
import os
import re
from pathlib import Path

from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.support.ui import WebDriverWait

PASTA_EVIDENCIAS = Path(__file__).resolve().parents[1] / "evidencias"
ESPERA_MAXIMA_SEGUNDOS = 10


def _ligado(valor):
    return str(valor).strip().lower() in ("1", "true", "sim", "yes")


def before_all(context):
    userdata = context.config.userdata
    # Endereço do site. Pode ser trocado sem mexer no código:
    #   PowerShell:  $env:TALENTLY_URL = "http://localhost:5173"
    context.url = os.environ.get("TALENTLY_URL", userdata.get("url", "http://localhost:8443"))
    # HEADLESS=0 abre a janela do Chrome para você ver o teste acontecendo.
    context.headless = _ligado(os.environ.get("HEADLESS", userdata.get("headless", "1")))
    # behave -D incluir_pendentes=1  roda também os cenários marcados com @pendente.
    context.incluir_pendentes = _ligado(userdata.get("incluir_pendentes", "0"))


def before_scenario(context, scenario):
    if "pendente" in scenario.tags and not context.incluir_pendentes:
        scenario.skip("Aguardando o modelo conectado ao site (defeito D2). "
                      "Para rodar mesmo assim: behave -D incluir_pendentes=1")
        return

    opcoes = Options()
    if context.headless:
        opcoes.add_argument("--headless=new")
    opcoes.add_argument("--window-size=1366,900")
    opcoes.add_argument("--lang=pt-BR")
    context.driver = webdriver.Chrome(options=opcoes)  # o Selenium baixa o ChromeDriver sozinho
    context.wait = WebDriverWait(context.driver, ESPERA_MAXIMA_SEGUNDOS)


def after_scenario(context, scenario):
    driver = getattr(context, "driver", None)
    if driver is None:  # cenário pulado: não abriu navegador
        return
    try:
        PASTA_EVIDENCIAS.mkdir(parents=True, exist_ok=True)
        nome = re.sub(r"[^A-Za-z0-9]+", "_", scenario.name).strip("_")[:80]
        status = getattr(scenario.status, "name", str(scenario.status))
        driver.save_screenshot(str(PASTA_EVIDENCIAS / f"{nome}__{status}.png"))
    finally:
        driver.quit()
