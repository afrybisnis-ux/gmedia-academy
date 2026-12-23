#!/usr/bin/env python3
"""
Verification suite for MERINTIS / GMEDIA Academy Business Portfolio Showcase.
Runs under Python 3 (no external deps) to verify API contracts, PHP syntax balance,
HTML/JS structure, and integration bridges.
"""
import os
import re
import sys
import unittest

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
PUBLIC_API = os.path.join(ROOT, "public_html", "api", "index.php")
BACKEND_API = os.path.join(ROOT, "backend", "api", "index.php")


def read_text(path: str) -> str:
    with open(path, "r", encoding="utf-8") as f:
        return f.read()


def check_php_delimiter_balance(src: str) -> tuple[bool, str]:
    """Lightweight lexer checking {}, (), [] balance outside strings/comments."""
    stack = []
    pairs = {"}": "{", ")": "(", "]": "["}
    i = 0
    n = len(src)
    line = 1
    in_single = False
    in_double = False
    in_line_comment = False
    in_block_comment = False

    while i < n:
        ch = src[i]
        nxt = src[i + 1] if i + 1 < n else ""

        if ch == "\n":
            line += 1
            in_line_comment = False
            i += 1
            continue

        if in_line_comment:
            i += 1
            continue

        if in_block_comment:
            if ch == "*" and nxt == "/":
                in_block_comment = False
                i += 2
            else:
                i += 1
            continue

        if in_single:
            if ch == "\\" and i + 1 < n:
                i += 2
            elif ch == "'":
                in_single = False
                i += 1
            else:
                i += 1
            continue

        if in_double:
            if ch == "\\" and i + 1 < n:
                i += 2
            elif ch == '"':
                in_double = False
                i += 1
            else:
                i += 1
            continue

        if ch == "/" and nxt == "/":
            in_line_comment = True
            i += 2
            continue
        if ch == "/" and nxt == "*":
            in_block_comment = True
            i += 2
            continue
        if ch == "'":
            in_single = True
            i += 1
            continue
        if ch == '"':
            in_double = True
            i += 1
            continue

        if ch in "{([":
            stack.append((ch, line))
        elif ch in "})]":
            if not stack or stack[-1][0] != pairs[ch]:
                return False, f"Mismatched {ch} at line {line}"
            stack.pop()
        i += 1

    if in_single or in_double or in_block_comment:
        return False, "Unclosed string or block comment at EOF"
    if stack:
        ch, ln = stack[-1]
        return False, f"Unclosed {ch} opened at line {ln}"
    return True, "OK"


class Task1PortfolioApiTests(unittest.TestCase):
    def setUp(self):
        self.api = read_text(PUBLIC_API)

    def test_php_delimiter_balance(self):
        ok, msg = check_php_delimiter_balance(self.api)
        self.assertTrue(ok, f"PHP syntax balance error: {msg}")

    def test_guest_pii_stripping_on_submissions(self):
        m = re.search(
            r"if \(\$role === 'member' && \$currentUser !== null\).*?return \$clean;",
            self.api,
            re.DOTALL,
        )
        self.assertIsNotNone(m, "scope_state_for_user member/guest block not found")
        block = m.group(0)
        guest_part = block.split("} else {", 1)[1]
        self.assertIn("whatsappBusiness", guest_part, "Guest branch must strip whatsappBusiness")
        self.assertIn("emailBusiness", guest_part, "Guest branch must strip emailBusiness")
        self.assertIn("ownerEmail", guest_part, "Guest branch must strip ownerEmail")

    def test_save_portfolio_image_helper_and_action(self):
        self.assertIn("function save_portfolio_image_data_url(", self.api)
        self.assertIn("2 * 1024 * 1024", self.api)
        self.assertIn("/uploads/portfolio", self.api)
        self.assertIn("if ($action === 'upload_portfolio_image')", self.api)

    def test_submit_business_extended_portfolio_fields(self):
        start = self.api.find("if ($action === 'create_submission' || $action === 'submit_business')")
        end = self.api.find("if ($action === 'update_submission')", start)
        self.assertGreater(start, 0)
        self.assertGreater(end, start)
        block = self.api[start:end]

        for field in ["tagline", "foundedYear", "teamSize", "highlights", "portfolioItems", "endorsements"]:
            self.assertIn(field, block, f"submit_business must handle {field}")

        # Admin check must recognize super_admin (with underscore)
        self.assertIn("['admin', 'super_admin']", block)
        self.assertNotIn("['admin', 'superadmin']", block)


class Task2EndorsementApiTests(unittest.TestCase):
    def setUp(self):
        self.api = read_text(PUBLIC_API)

    def test_add_endorsement_action_rules(self):
        start = self.api.find("if ($action === 'add_endorsement')")
        self.assertGreater(start, 0, "add_endorsement action missing")
        end = self.api.find("if ($action === 'delete_endorsement')", start)
        self.assertGreater(end, start, "delete_endorsement action missing")
        block = self.api[start:end]

        self.assertIn("require_auth($state)", block)
        self.assertIn("mb_strlen", block)
        self.assertIn("http_response_code(403)", block, "Must block self-endorsement with 403")
        self.assertIn("authorUserId", block)
        self.assertIn("authorName", block)
        self.assertIn("authorCompany", block)
        self.assertIn("generate_secure_id('end')", block)

    def test_delete_endorsement_action_authorization(self):
        start = self.api.find("if ($action === 'delete_endorsement')")
        self.assertGreater(start, 0, "delete_endorsement action missing")
        block = self.api[start : start + 2500]
        self.assertIn("require_auth($state)", block)
        self.assertIn("authorUserId", block)
        self.assertIn("['admin', 'super_admin']", block)
        self.assertIn("http_response_code(403)", block)

    def test_backend_api_synced_with_public_api(self):
        self.assertEqual(
            read_text(PUBLIC_API),
            read_text(BACKEND_API),
            "backend/api/index.php must be synced with public_html/api/index.php",
        )


class Task3PortfolioPageTests(unittest.TestCase):
    PORTFOLIO_DIR = os.path.join(ROOT, "public_html", "business", "portfolio")

    def test_portfolio_files_exist(self):
        for name in ["index.html", "portfolio.css", "portfolio.js"]:
            path = os.path.join(self.PORTFOLIO_DIR, name)
            self.assertTrue(os.path.isfile(path), f"Missing {path}")

    def test_portfolio_html_structure(self):
        html = read_text(os.path.join(self.PORTFOLIO_DIR, "index.html"))
        self.assertIn("portfolio.css", html)
        self.assertIn("portfolio.js", html)
        self.assertIn("/business/", html)
        self.assertIn('id="portfolio-root"', html)

    def test_portfolio_js_contracts_and_security(self):
        js = read_text(os.path.join(self.PORTFOLIO_DIR, "portfolio.js"))
        ok, msg = check_php_delimiter_balance(js)
        self.assertTrue(ok, f"JS delimiter balance error: {msg}")
        for required in [
            "URLSearchParams",
            "/api/index.php",
            "credentials",
            "escapeHtml",
            "Masuk sebagai Member untuk Melihat Kontak Bisnis",
            "/login/",
            "upload_portfolio_image",
            "submit_business",
            "add_endorsement",
            "delete_endorsement",
            "create_collab",
            "Bagikan Link",
            "Bisnis tidak ditemukan",
        ]:
            self.assertIn(required, js, f"portfolio.js missing required contract: {required}")


class Task4BridgeAndCacheTests(unittest.TestCase):
    BRIDGE_JS = os.path.join(ROOT, "public_html", "business", "portfolio", "bridge.js")
    BIZ_HTML = os.path.join(ROOT, "public_html", "business", "index.html")
    AKUN_HTML = os.path.join(ROOT, "public_html", "akun", "index.html")
    SW_JS = os.path.join(ROOT, "public_html", "sw.js")

    def test_bridge_js_exists_and_valid(self):
        self.assertTrue(os.path.isfile(self.BRIDGE_JS), "Missing bridge.js")
        js = read_text(self.BRIDGE_JS)
        ok, msg = check_php_delimiter_balance(js)
        self.assertTrue(ok, f"bridge.js delimiter error: {msg}")
        for required in [
            "MutationObserver",
            "/business/portfolio/?id=",
            "Lihat Portofolio",
            "Kelola Portofolio Bisnis Saya",
            "data-portfolio-linked",
        ]:
            self.assertIn(required, js)

    def test_html_pages_load_bridge(self):
        self.assertIn('/business/portfolio/bridge.js', read_text(self.BIZ_HTML))
        self.assertIn('/business/portfolio/bridge.js', read_text(self.AKUN_HTML))

    def test_service_worker_cache_bumped(self):
        self.assertIn('const CACHE_NAME = "gmedia-pwa-v19";', read_text(self.SW_JS))


class FinalReviewRegressionTests(unittest.TestCase):
    PORTFOLIO_DIR = os.path.join(ROOT, "public_html", "business", "portfolio")
    BIZ_HTML = os.path.join(ROOT, "public_html", "business", "index.html")
    AKUN_HTML = os.path.join(ROOT, "public_html", "akun", "index.html")

    def test_frontend_reads_user_key_not_currentUser(self):
        pjs = read_text(os.path.join(self.PORTFOLIO_DIR, "portfolio.js"))
        bjs = read_text(os.path.join(self.PORTFOLIO_DIR, "bridge.js"))
        self.assertIn("res.user || null", pjs)
        self.assertNotIn("res.currentUser", pjs)
        self.assertIn("json.user || null", bjs)
        self.assertNotIn("json.currentUser", bjs)

    def test_create_collab_uses_request_wrapper(self):
        pjs = read_text(os.path.join(self.PORTFOLIO_DIR, "portfolio.js"))
        idx = pjs.find('action: "create_collab"')
        self.assertGreater(idx, 0)
        snippet = pjs[idx : idx + 450]
        self.assertIn("request:", snippet, "create_collab payload must wrap fields in request: { ... }")

    def test_admin_edit_primary_business_uses_target_owner_not_acting_admin(self):
        api = read_text(PUBLIC_API)
        start = api.find("if ($action === 'create_submission' || $action === 'submit_business')")
        end = api.find("if ($action === 'add_endorsement')", start)
        block = api[start:end]
        self.assertIn("$targetOwnerId", block, "submit_business must scope isPrimary/profile sync to $targetOwnerId")

    def test_delete_endorsement_guards_submissions_array(self):
        api = read_text(PUBLIC_API)
        start = api.find("if ($action === 'delete_endorsement')")
        end = api.find("if ($action === 'update_submission')", start)
        block = api[start:end]
        self.assertIn("!isset($state['submissions']) || !is_array($state['submissions'])", block)

    def test_assets_have_cache_busting_version_query(self):
        phtml = read_text(os.path.join(self.PORTFOLIO_DIR, "index.html"))
        bhtml = read_text(self.BIZ_HTML)
        ahtml = read_text(self.AKUN_HTML)
        self.assertIn("portfolio.css?v=", phtml)
        self.assertIn("portfolio.js?v=", phtml)
        self.assertIn("bridge.js?v=", bhtml)
        self.assertIn("bridge.js?v=", ahtml)

    def test_bridge_updates_reused_dom_nodes_via_portfolio_id(self):
        bjs = read_text(os.path.join(self.PORTFOLIO_DIR, "bridge.js"))
        self.assertIn("data-portfolio-id", bjs)
        self.assertIn("observer.disconnect()", bjs)


if __name__ == "__main__":
    unittest.main(verbosity=2)
