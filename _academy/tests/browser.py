import os
from playwright.sync_api import sync_playwright
import json
base = 'http://127.0.0.1:3300'
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=None if os.getenv('USE_BUNDLED_BROWSER') else '/usr/bin/chromium',args=['--no-sandbox'])
    t = b.new_page(viewport={'width':360,'height':800})
    t.set_default_timeout(6000)
    t.on('pageerror',lambda error: print(error))
    assert t.request.get(base+'/learn/lessons.js').status == 403
    assert t.request.get(base+'/api/progress').status == 403
    assert t.request.post(base+"/auth/enroll",headers={"Origin":"https://other.example"}).status==403
    t.goto(base+'/academy')
    t.get_by_role("link", name="Privacy Policy", exact=True).click()
    assert t.url == base+"/privacy-policy"
    assert "Supabase Auth" in t.locator("main").inner_text()
    assert t.evaluate("document.documentElement.scrollWidth<=innerWidth")
    t.get_by_text("Back to the academy").click()
    t.get_by_text('Continue with Google').click()
    t.get_by_text('Enroll for free').click()
    t.wait_for_selector('.grid a')
    assert t.locator('.grid a').count()==16
    assert t.request.put(base+"/api/progress",headers={"Origin":base},data={"version":2}).status==400
    t.locator('.cta').click()
    t.locator('textarea').fill('account note')
    t.locator('input[type=checkbox]').first.check()
    t.wait_for_selector('text=Saved to your account')
    t.reload()
    t.wait_for_selector('textarea')
    assert t.locator('textarea').input_value()=='account note'
    assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
    other=b.new_page()
    other.set_default_timeout(6000)
    other.goto(base+'/academy')
    other.get_by_text('Continue with GitHub').click()
    other.get_by_text('Open course').click()
    other.locator('.cta').click()
    assert other.locator('textarea').input_value()=='account note'
    other.locator('textarea').fill('second device')
    other.wait_for_selector('text=Saved to your account')
    t.locator('textarea').fill('older edit')
    t.wait_for_selector('text=Account or progress changed')
    other.reload()
    assert other.locator('textarea').input_value()=='second device'
    with other.expect_download() as d:
        other.locator('#backup').click()
    backup=json.loads(d.value.path().read_text())
    backup['weeks'][0]['notes']='imported'
    other.on('dialog',lambda dialog:dialog.accept())
    other.locator('#file').set_input_files(dict(name='legacy.json',mimeType='application/json',buffer=json.dumps(backup).encode()))
    other.wait_for_selector('text=Saved to your account')
    other.reload()
    assert other.locator('textarea').input_value()=='imported'
    other.get_by_text('Dashboard',exact=True).first.click()
    other.wait_for_selector("text=Learning analytics")
    for week in backup["weeks"]:
        week["done"]=[True]*5
    other.locator('#file').set_input_files(dict(name='full.json',mimeType='application/json',buffer=json.dumps(backup).encode()))
    other.wait_for_selector('text=Saved to your account')
    other.get_by_text('My account').click()
    other.get_by_label("Certificate name").fill("Example Learner")
    other.get_by_role("checkbox").check()
    other.get_by_text("Publish completion record").click()
    other.get_by_text("View or print certificate").click()
    other.wait_for_selector("h1:text('Example Learner')")
    url=other.url
    assert b.new_page().request.get(url).status==200
    other.goto(base+"/admin")
    other.wait_for_selector("text=Weekly completion")
    assert other.get_by_label("Buy Me a Coffee username").input_value()=="test"
    other.goto(base+"/academy")
    other.get_by_text("Unpublish certificate").click()
    other.wait_for_selector("text=Publish completion record")
    assert other.request.get(url).status==404
    other.get_by_text('Sign out').click()
    other.wait_for_selector('text=Continue with Google')
    assert other.request.get(base+'/learn/delivery.py').status==403
    print('Browser checks passed')
