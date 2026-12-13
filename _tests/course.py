"""Run from a temporary directory with Python Playwright and Chromium. Pass portfolio root URL as argument."""
from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in (360,1366):
  t=b.new_page(viewport=dict(width=width,height=820))
  t.set_default_timeout(10000)
  errors=[]
  t.on("pageerror",lambda e:errors.append(str(e)))
  t.on("dialog",lambda d:d.accept())
  t.goto(sys.argv[1])
  t.get_by_text('Courses',exact=True).first.click()
  t.locator('.cta').click()
  t.wait_for_selector('.grid a')
  assert t.locator('.grid a').count()==16
  url=t.url
  for page in ['Dashboard','Research','Architecture','Labs','Capstone','Interviews']+[f'week-{i:02}' for i in range(1,17)]:
   t.goto(url+'#'+page)
   t.wait_for_function('document.title.startsWith("'+page+'")' if not page.startswith('week') else 'document.querySelector("article small")?.innerText.toLowerCase().includes("week '+page[-2:]+'")')
   assert t.evaluate('document.documentElement.scrollWidth<=innerWidth'),page
   if page.startswith('week'):
    assert t.locator('details').count()==2
    assert t.locator('li').count()==4
    assert t.locator('code').inner_text()
  t.locator('textarea').fill('</textarea><b>notes')
  t.locator('input[type=checkbox]').first.check()
  t.locator('[data-field=hours]').fill('2.5')
  t.locator('#mode').click()
  theme=t.locator('html').get_attribute('data-theme')
  t.reload()
  assert t.locator('textarea').input_value().startswith('</textarea>')
  assert t.locator('html').get_attribute('data-theme')==theme
  with t.expect_download() as d:t.locator('#backup').click()
  t.locator('textarea').fill('changed')
  t.locator('#file').set_input_files(d.value.path())
  t.wait_for_function('document.querySelector("textarea").value.startsWith("<")')
  t.locator('#file').set_input_files(dict(name='bad.json',mimeType='application/json',buffer=b'{}'))
  t.wait_for_selector('text=Invalid course backup')
  t.locator('nav a[href="#Dashboard"]').click()
  t.locator('[data-grade="0"]').fill('100')
  assert t.locator('output').inner_text()=='15'
  assert '1.25%' in t.locator('main').inner_text()
  assert not errors,errors
  print(width,'passed')
