"""Seção de demonstrações (PC + celular). Requer `npm run fresh`. Rodar: python -P tests-browser/test_demos.py"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # -P não inclui a pasta do script
from playwright.sync_api import sync_playwright
from helpers import ARGS, check, finish, page_at

URLS = {
    "https://lustro-seven.vercel.app/",
    "https://vespera-skin-lab.vercel.app/",
    "https://site03-confete.vercel.app/",
    "https://dentista-pied.vercel.app/",
}
ORDEM = ["Véspera Skin Lab", "Confete", "Ana & Lucas Odontologia", "LUSTRO"]

# translateY atual de cada imagem que desce num card (0 quando parada).
TY = """(i) => [...document.querySelectorAll('#demonstracoes article.demo')[i].querySelectorAll('img.device-rola')]
  .map((img) => new DOMMatrixReadOnly(getComputedStyle(img).transform).m42)"""


def abrir(browser, largura, tier="estatico", **opcoes):
    context, page, errors = page_at(browser, largura, f"?tier={tier}", **opcoes)
    page.wait_for_function("(t) => document.querySelector('#topo').dataset.tier === t", arg=tier)
    if tier != "estatico":
        page.wait_for_function("() => !!window.__door")
        page.evaluate("() => window.__door.goto(1)")
        page.wait_for_function("() => window.__door.progress > 0.999")
    return context, page, errors


def carregar_imagens(page):
    page.evaluate("() => document.querySelectorAll('#demonstracoes img').forEach((i) => { i.loading = 'eager'; })")
    page.wait_for_function("() => [...document.querySelectorAll('#demonstracoes img')].every((i) => i.complete && i.naturalWidth > 0)")


def rolar_ate_card(page, i):
    page.evaluate("(i) => document.querySelectorAll('#demonstracoes article.demo')[i].scrollIntoView({ block: 'center', behavior: 'instant' })", i)
    page.wait_for_function("(i) => { const r = document.querySelectorAll('#demonstracoes article.demo')[i].getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }", arg=i)


def test_quatro_cards_com_rotulo(browser):
    context, page, errors = abrir(browser, 1440)
    cards = page.locator("#demonstracoes article.demo")
    check("4 article.demo", cards.count() == 4, str(cards.count()))
    for i in range(cards.count()):
        card = cards.nth(i)
        check(f"card {i}: rótulo Demonstração", "Demonstração" in card.text_content())
        alts = [card.locator("img").nth(j).get_attribute("alt") or "" for j in range(card.locator("img").count())]
        check(f"card {i}: 2 imagens com alt", len(alts) == 2 and all(a.strip() for a in alts), str(alts))
    nomes = [cards.nth(i).locator("h3").text_content().strip() for i in range(cards.count())]
    check("ordem com LUSTRO por último", nomes == ORDEM, str(nomes))
    check("h2 ligado à seção", page.locator("#demonstracoes[aria-labelledby='demonstracoes-titulo'] h2#demonstracoes-titulo").count() == 1)
    check("sem pageerror", not errors, str(errors))
    context.close()


def test_links_abrem_em_nova_aba(browser):
    context, page, errors = abrir(browser, 1440)
    links = page.locator('#demonstracoes a[href^="https://"]')
    check("4 links externos", links.count() == 4, str(links.count()))
    hrefs = set()
    for i in range(links.count()):
        a = links.nth(i)
        hrefs.add(a.get_attribute("href"))
        check(f"link {i}: target _blank", a.get_attribute("target") == "_blank")
        check(f"link {i}: rel noopener", "noopener" in (a.get_attribute("rel") or ""))
    check("endereços das demonstrações", hrefs == URLS, str(hrefs))
    context.close()


def test_imagens_carregam_e_layout(browser):
    for largura in (1440, 390):
        context, page, errors = abrir(browser, largura)
        page.locator("#demonstracoes").scroll_into_view_if_needed()
        carregar_imagens(page)
        n = page.evaluate("() => document.querySelectorAll('#demonstracoes img').length")
        check(f"{largura}px: 8 imagens carregadas", n == 8, str(n))
        check(f"{largura}px: sem rolagem horizontal", page.evaluate("() => document.documentElement.scrollWidth <= innerWidth"))
        pc_visivel = page.evaluate("() => [...document.querySelectorAll('.demo-pc')].map((e) => getComputedStyle(e).display !== 'none')")
        cel_visivel = page.evaluate("() => [...document.querySelectorAll('#demonstracoes .phone-frame')].every((e) => e.getBoundingClientRect().width > 0)")
        check(f"{largura}px: celulares visíveis", cel_visivel)
        if largura > 760:
            check("1440px: molduras de PC visíveis", all(pc_visivel), str(pc_visivel))
            lados = page.evaluate(
                "() => [...document.querySelectorAll('#demonstracoes .demo-aparelhos')].map((e) => Math.round(e.getBoundingClientRect().left))"
            )
            check("1440px: cards alternam o lado dos aparelhos", lados[0] != lados[1] and lados[0] == lados[2], str(lados))
        else:
            check("390px: moldura de PC escondida", not any(pc_visivel), str(pc_visivel))
        context.close()


def test_descida_hover_pc(browser):
    context, page, errors = abrir(browser, 1440, "completo")
    carregar_imagens(page)
    rolar_ate_card(page, 0)
    page.locator("#demonstracoes article.demo").nth(0).locator(".demo-aparelhos").hover()
    page.wait_for_function(f"() => ({TY})(0).every((y) => y < -50)")
    check("hover: as duas telas descem", True)
    page.mouse.move(5, 5)
    page.wait_for_function(f"() => ({TY})(0).every((y) => Math.abs(y) < 1)")
    check("saída do mouse: as telas voltam ao topo", True)
    check("sem pageerror", not errors, str(errors))
    context.close()


def test_descida_entrada_celular(browser):
    context, page, errors = abrir(browser, 390, "leve")
    carregar_imagens(page)
    antes = page.evaluate("() => window.scrollY")
    rolar_ate_card(page, 2)
    # no celular só o aparelho aparece (a moldura de PC fica escondida e não se move)
    page.wait_for_function(
        "() => new DOMMatrixReadOnly(getComputedStyle(document.querySelectorAll('#demonstracoes article.demo')[2]"
        ".querySelector('.phone-frame img.device-rola')).transform).m42 < -50"
    )
    check("celular: a tela desce ao aparecer", True)
    depois = page.evaluate("() => window.scrollY")
    page.evaluate("() => window.scrollBy(0, 400)")
    page.wait_for_function("(y) => window.scrollY > y", arg=depois)
    check("celular: a página continua rolando", depois > antes)
    context.close()


def test_celular_so_desce_com_a_porta_aberta(browser):
    """leve: com a porta fechada as demonstrações estão encolhidas no vão; a descida espera a porta abrir."""
    context, page, errors = page_at(browser, 390, "?tier=leve")
    page.wait_for_function("() => document.querySelector('#topo').dataset.tier === 'leve'")
    page.wait_for_function("() => !!window.__door")
    carregar_imagens(page)
    page.wait_for_function("() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true))))")
    cel = (
        "() => new DOMMatrixReadOnly(getComputedStyle(document.querySelectorAll('#demonstracoes article.demo')[0]"
        ".querySelector('.phone-frame img.device-rola')).transform).m42"
    )
    check("porta fechada: tela do celular parada no topo", abs(page.evaluate(cel)) < 1, str(page.evaluate(cel)))
    # No meio da abertura as demonstrações já estão na tela, mas pequenas (ou transparentes): ainda não desce.
    for meio in (0.2, 0.5):
        page.evaluate("(a) => window.__door.goto(a)", meio)
        page.wait_for_function("(a) => Math.abs(window.__door.progress - a) < 0.01", arg=meio)
        page.wait_for_function("() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true))))")
        inline = page.evaluate("() => document.querySelector('#demonstracoes .phone-frame img.device-rola').style.transform")
        check(f"porta em {meio}: nenhuma descida iniciada", inline in ("", "none"), inline)
    page.evaluate("() => window.__door.goto(1)")
    page.wait_for_function("() => window.__door.progress > 0.999")
    rolar_ate_card(page, 0)
    page.wait_for_function(f"() => ({cel})() < -50")
    check("porta aberta: a tela do celular desce", True)
    context.close()


def test_parado(browser):
    for largura in (1440, 390):
        for tier, opcoes in (("estatico", {}), ("completo", {"reduced_motion": "reduce"})):
            context, page, errors = abrir(browser, largura, tier, **opcoes)
            carregar_imagens(page)
            rolar_ate_card(page, 1)
            if largura > 760:
                page.locator("#demonstracoes article.demo").nth(1).locator(".demo-aparelhos").hover()
            # o hook aplica o transform já no pointerenter; dois quadros bastam para ele aparecer
            page.wait_for_function("() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true))))")
            ty = page.evaluate(f"() => ({TY})(1)")
            inline = page.evaluate("() => [...document.querySelectorAll('#demonstracoes article.demo')[1].querySelectorAll('img.device-rola')].map((i) => i.style.transform)")
            check(f"{largura}px {tier}: nenhum transform aplicado", all(t in ("", "none") for t in inline), str(inline))
            check(f"{largura}px {tier} {opcoes or ''}: telas paradas no topo", all(abs(y) < 1 for y in ty), str(ty))
            context.close()


def test_resize_no_meio(browser):
    context, page, errors = abrir(browser, 1440, "completo")
    carregar_imagens(page)
    rolar_ate_card(page, 0)
    page.locator("#demonstracoes article.demo").nth(0).locator(".demo-aparelhos").hover()
    page.wait_for_function(f"() => ({TY})(0).some((y) => y < -50)")
    page.set_viewport_size({"width": 390, "height": 844})
    page.wait_for_function(f"() => ({TY})(0).every((y) => Math.abs(y) < 1)")
    check("resize: as telas voltam ao topo", True)
    check("resize: sem rolagem horizontal", page.evaluate("() => document.documentElement.scrollWidth <= innerWidth"))
    context.close()


if __name__ == "__main__":
    with sync_playwright() as p:
        browser = p.chromium.launch(args=ARGS)
        for teste in (
            test_quatro_cards_com_rotulo,
            test_links_abrem_em_nova_aba,
            test_imagens_carregam_e_layout,
            test_descida_hover_pc,
            test_descida_entrada_celular,
            test_celular_so_desce_com_a_porta_aberta,
            test_parado,
            test_resize_no_meio,
        ):
            try:
                teste(browser)
            except Exception as erro:
                check(f"{teste.__name__} terminou sem exceção", False, str(erro).splitlines()[0])
        browser.close()
    finish()
