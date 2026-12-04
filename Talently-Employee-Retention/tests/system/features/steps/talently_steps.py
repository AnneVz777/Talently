# -*- coding: utf-8 -*-
"""Passos (steps) dos cenários em Gherkin, escritos com Selenium.

Cada função abaixo é ligada a uma frase do arquivo talently.feature.
Os elementos da tela são localizados pelo atributo data-testid, que foi
colocado de propósito no código do site (src/App.tsx) para os testes.
"""
import re
import time

from behave import given, then, when
from selenium.common.exceptions import (
    ElementClickInterceptedException,
    StaleElementReferenceException,
    TimeoutException,
    WebDriverException,
)
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import Select

# Funcionário de exemplo (entrada válida, dentro das faixas do Plano de Teste).
FUNCIONARIO_EXEMPLO = {
    "education": "Bachelors",
    "joiningYear": "2017",
    "city": "Bangalore",
    "age": "34",
    "gender": "Male",
    "paymentTier": "3",
    "everBenched": "No",
    "experience": "0",
}
CAMPOS_DE_LISTA = {"education", "city", "gender", "paymentTier", "everBenched"}

# O login do site é só visual (não valida em servidor): qualquer e-mail com "@" e qualquer senha entram.
EMAIL_DE_TESTE = "avaliacao@talently.test"
SENHA_DE_TESTE = "senha-de-teste"


# ----------------------------------------------------------------- ajudantes
def _seletor(testid):
    return (By.CSS_SELECTOR, f'[data-testid="{testid}"]')


def _rolar_e_aguardar_estabilidade(driver, locator, timeout=10):
    el = driver.find_element(*locator)
    driver.execute_script(
        "arguments[0].scrollIntoView({block: 'center', inline: 'nearest', behavior: 'instant'});",
        el,
    )

    ultimo_rect = None
    inicio = time.monotonic()
    while time.monotonic() - inicio < min(timeout, 2.0):
        try:
            el = driver.find_element(*locator)
            rect = driver.execute_script(
                "const r = arguments[0].getBoundingClientRect();"
                "return {x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height)};",
                el,
            )
            if rect == ultimo_rect and rect["w"] > 0 and rect["h"] > 0:
                return el
            ultimo_rect = rect
        except StaleElementReferenceException:
            ultimo_rect = None
        time.sleep(0.05)

    return driver.find_element(*locator)


def esperar_visivel(context, testid, descricao=None):
    """Espera (até 10 s) o elemento aparecer. Se não aparecer, explica o que faltou."""
    try:
        return context.wait.until(EC.visibility_of_element_located(_seletor(testid)))
    except TimeoutException:
        raise AssertionError(
            f"Não apareceu na tela: {descricao or testid} (data-testid='{testid}'). "
            f"Endereço atual: {context.driver.current_url}"
        )


def clicar(context, testid):
    """Rola até o botão, aguarda estabilizar e clica; tenta de novo se houver transição na tela."""
    locator = _seletor(testid)
    for _ in range(4):
        try:
            _rolar_e_aguardar_estabilidade(context.driver, locator)
            el = context.wait.until(EC.element_to_be_clickable(locator))
            el.click()
            return
        except (ElementClickInterceptedException, StaleElementReferenceException):
            time.sleep(0.25)
            try:
                el = _rolar_e_aguardar_estabilidade(context.driver, locator)
                context.driver.execute_script("arguments[0].click();", el)
                return
            except (ElementClickInterceptedException, StaleElementReferenceException, TimeoutException):
                time.sleep(0.25)
        except TimeoutException:
            time.sleep(0.25)

    raise AssertionError(f"Não consegui clicar em data-testid='{testid}': o botão não ficou disponível.")


def abrir_site(context):
    try:
        context.driver.get(context.url)
    except WebDriverException as erro:
        raise AssertionError(
            f"Não consegui abrir {context.url}. O site está rodando? "
            f"Em outro terminal execute 'npm run dev'. Detalhe: {erro.msg}"
        )
    esperar_visivel(context, "pagina-inicial", "página inicial do Talently")


def ir_para_nova_previsao(context):
    """Caminho do usuário: Entrar -> login de teste -> Visão geral -> Nova previsão."""
    clicar(context, "entrar")
    esperar_visivel(context, "form-login", "formulário de login")
    esperar_visivel(context, "campo-email").send_keys(EMAIL_DE_TESTE)
    esperar_visivel(context, "campo-senha").send_keys(SENHA_DE_TESTE)
    clicar(context, "botao-entrar")
    esperar_visivel(context, "pagina-dashboard", "painel (Visão geral)")
    clicar(context, "menu-new")
    esperar_visivel(context, "form-previsao", "formulário Nova previsão")


def preencher_formulario(context, **sobrescrever):
    """Preenche o formulário com o funcionário de exemplo.
    Para trocar um valor:  preencher_formulario(context, age="21").
    Para deixar um campo em branco:  preencher_formulario(context, age=None)."""
    dados = dict(FUNCIONARIO_EXEMPLO)
    dados.update(sobrescrever)
    for campo, valor in dados.items():
        if valor is None:
            continue
        elemento = esperar_visivel(context, f"campo-{campo}")
        if campo in CAMPOS_DE_LISTA:
            Select(elemento).select_by_visible_text(valor)
        else:
            elemento.clear()
            elemento.send_keys(valor)


# -------------------------------------------------------------------- Dado
@given("que o Talently está em execução")
def passo_site_em_execucao(context):
    abrir_site(context)


@given('que estou na página "{pagina}"')
def passo_estou_na_pagina(context, pagina):
    assert pagina == "Nova previsão", f"Página '{pagina}' ainda não é suportada pelos testes."
    ir_para_nova_previsao(context)


@given("que fiz uma previsão válida")
def passo_fiz_previsao_valida(context):
    ir_para_nova_previsao(context)
    preencher_formulario(context)
    clicar(context, "gerar-previsao")
    esperar_visivel(context, "pagina-resultado", "tela de resultado")


# ------------------------------------------------------------------ Quando
@when("abro a página inicial")
def passo_abro_pagina_inicial(context):
    abrir_site(context)


@when("preencho o formulário com o funcionário de exemplo")
def passo_preencho_exemplo(context):
    preencher_formulario(context)


@when("preencho o formulário e deixo a idade em branco")
def passo_preencho_sem_idade(context):
    preencher_formulario(context, age=None)


@when("preencho o formulário com a idade {idade:d}")
def passo_preencho_com_idade(context, idade):
    preencher_formulario(context, age=str(idade))


@when("solicito a previsão")
def passo_solicito_previsao(context):
    clicar(context, "gerar-previsao")


# ------------------------------------------------------------------- Então
@then('vejo o título "{titulo}"')
def passo_vejo_titulo(context, titulo):
    esperar_visivel(context, "titulo-principal", "título da página inicial")
    atual = context.driver.title
    assert titulo.lower() in atual.lower(), f"O título da aba deveria conter '{titulo}', mas é '{atual}'."


@then("vejo a descrição do objetivo da plataforma")
def passo_vejo_descricao(context):
    texto = esperar_visivel(context, "descricao-objetivo", "descrição do objetivo").text
    assert "retenção" in texto.lower(), f"A descrição deveria falar de retenção, mas mostra: '{texto}'."


@then("vejo a tela de resultado da análise")
def passo_vejo_resultado(context):
    esperar_visivel(context, "pagina-resultado", "tela de resultado da análise")


@then("vejo os dados do funcionário de exemplo entre os dados enviados")
def passo_vejo_dados_exemplo(context):
    for campo, esperado in FUNCIONARIO_EXEMPLO.items():
        atual = esperar_visivel(context, f"dado-{campo}").text.strip()
        assert atual == esperado, f"No resultado, {campo} deveria ser '{esperado}', mas é '{atual}'."


@then("vejo a idade {idade:d} entre os dados enviados")
def passo_vejo_idade_enviada(context, idade):
    atual = esperar_visivel(context, "dado-age", "idade nos dados enviados").text.strip()
    assert atual == str(idade), f"No resultado, a idade deveria ser {idade}, mas é '{atual}'."


@then("não vejo mensagem de erro")
def passo_sem_erro(context):
    erros = context.driver.find_elements(By.CSS_SELECTOR, '[data-testid^="erro-"]')
    assert not erros, f"Não era para haver erro, mas apareceu: {[e.text for e in erros]}"


@then("vejo a mensagem de campos obrigatórios")
def passo_vejo_obrigatorio(context):
    texto = esperar_visivel(context, "erro-age", "mensagem de erro do campo Age").text
    assert "obrigatório" in texto.lower(), f"A mensagem deveria dizer que o campo é obrigatório, mas diz: '{texto}'."


@then("vejo a mensagem sobre a faixa de {minimo:d} a {maximo:d} anos")
def passo_vejo_faixa(context, minimo, maximo):
    texto = esperar_visivel(context, "erro-age", "mensagem de erro do campo Age").text
    assert str(minimo) in texto and str(maximo) in texto, (
        f"A mensagem deveria citar a faixa {minimo} a {maximo}, mas diz: '{texto}'."
    )


@then("não vejo nenhuma previsão")
def passo_sem_previsao(context):
    # Este passo vem sempre DEPOIS de esperar a mensagem de erro, então a tela já reagiu.
    resultado = context.driver.find_elements(*_seletor("pagina-resultado"))
    assert not resultado, "A tela de resultado apareceu, mas a entrada inválida não deveria gerar previsão."


@then("o formulário continua disponível")
def passo_formulario_disponivel(context):
    esperar_visivel(context, "form-previsao", "formulário Nova previsão")


@then("vejo o aviso de que o resultado apoia a decisão humana")
def passo_vejo_aviso(context):
    texto = esperar_visivel(context, "aviso-uso-responsavel", "aviso de uso responsável").text.lower()
    assert "apoio" in texto and "humana" in texto, f"O aviso deveria falar de apoio à análise humana: '{texto}'."


@then('vejo a classificação "Permaneceu" ou "Saiu"')
def passo_vejo_classificacao(context):
    texto = esperar_visivel(context, "classificacao", "classificação").text.strip()
    assert texto in ("Permaneceu", "Saiu"), (
        f"A classificação deveria ser 'Permaneceu' ou 'Saiu', mas a tela mostra '{texto}' "
        "(o modelo ainda não está conectado ao site: defeito D2)."
    )


@then('vejo a probabilidade no formato "NN,N%"')
def passo_vejo_probabilidade(context):
    texto = esperar_visivel(context, "probabilidade", "probabilidade").text.strip()
    assert re.fullmatch(r"\d{1,3},\d%", texto), f"A probabilidade deveria ter o formato '87,3%', mas é '{texto}'."