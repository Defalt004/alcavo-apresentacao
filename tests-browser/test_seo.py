"""SEO e 404: python -P tests-browser/test_seo.py (precisa do servidor: npm run fresh)"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from helpers import ARGS, BASE, check, finish, page_at  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

with sync_playwright() as p:
    browser = p.chromium.launch(args=ARGS)
    api = browser.new_context().request

    r = api.get(BASE + "robots.txt")
    check("robots.txt 200 text/plain", r.status == 200 and "text/plain" in r.headers.get("content-type", ""))
    check("robots.txt bloqueia tudo e não tem sitemap", "Disallow: /" in r.text() and "Sitemap" not in r.text())

    r = api.get(BASE + "sitemap.xml")
    check("sitemap.xml não existe (fora do Google)", r.status == 404, str(r.status))

    for largura in (1440, 390):
        context, page, errors = page_at(browser, largura, "")
        check(f"{largura}: meta robots noindex, nofollow", page.locator('meta[name="robots"]').get_attribute("content") == "noindex, nofollow")
        og = {p: page.locator(f'meta[property="{p}"]').get_attribute("content") for p in ("og:url", "og:image", "og:title", "og:description")}
        check(f"{largura}: og:url e og:image absolutos", og["og:url"].startswith("https://") and og["og:image"].startswith("https://"), str(og))
        check(f"{largura}: og:title e og:description presentes", bool(og["og:title"]) and 50 < len(og["og:description"]) <= 155, str(og))
        context.close()

    r = api.get(BASE + "share.jpg")
    check("share.jpg 200 image/jpeg", r.status == 200 and r.headers.get("content-type") == "image/jpeg")

    r = api.get(BASE + "favicon.svg")
    check("favicon.svg 200", r.status == 200 and "svg" in r.headers.get("content-type", ""))

    r = api.get(BASE + "nao-existe")
    check("/nao-existe responde 404", r.status == 404)

    for largura in (1440, 390):
        context, page, errors = page_at(browser, largura, "nao-existe")
        page.wait_for_selector("h1")
        check(f"404 {largura}: título", page.inner_text("h1").strip() == "Essa página não existe.")
        check(f"404 {largura}: noindex", page.locator('meta[name="robots"]').get_attribute("content") == "noindex")
        check(f"404 {largura}: título da aba", page.title() == "Página não encontrada · Alcavo")
        check(f"404 {largura}: sem rolagem horizontal",
              page.evaluate("() => document.documentElement.scrollWidth <= document.documentElement.clientWidth"))
        links = page.locator('a[href="/"]')
        check(f"404 {largura}: link para o início", links.count() >= 1)
        links.first.click()
        page.wait_for_url(BASE)
        check(f"404 {largura}: link volta para a página inicial", page.url == BASE)
        check(f"404 {largura}: sem erros de script", not errors, str(errors))
        context.close()

    browser.close()
finish()
