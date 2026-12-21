"""Smoke-test the in-place visual effect on build/pages or a supplied file/site URL."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from urllib.parse import urljoin
import sys

from playwright.sync_api import expect, sync_playwright


class Quiet(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory='build/pages', **kwargs)

    def log_message(self, *args):
        pass

    def handle(self):
        try:
            super().handle()
        except (BrokenPipeError, ConnectionResetError):
            pass


def desktop(p):
    key, el = p.keyboard.press, p.locator
    position = '[campus.state.player.x, campus.state.player.y]'
    start = p.evaluate(position)
    expect(el('#mini')).to_be_visible()
    radar, menu, belt = (el(selector).bounding_box() for selector in ('#mini','#menuBtn','#belt'))
    assert radar['x']<30 and radar['y']<30
    assert radar['y']+radar['height']<=menu['y']
    assert radar['x']+radar['width']<=belt['x']
    key('m')
    expect(el('#map')).to_be_visible()
    expect(el('#mapTitle')).to_have_text('对战地图')
    assert p.evaluate("campus.map.scale > campus.map.min")
    center = p.evaluate('[campus.map.cx,campus.map.cy]')
    assert center == start, center
    expect(el('#warp')).to_be_hidden()
    expect(el('#airview')).to_be_hidden()
    el('#query').fill('理科楼连廊')
    el('#matches button').first.click()
    assert p.evaluate("campus.map.cx < -800")
    p.evaluate("document.getElementById('warp').click()")
    assert p.evaluate(position) == start
    assert el('#map').evaluate('map=>map.open')
    el('#plus').click()
    key('m')
    expect(el('#map')).to_be_hidden()
    assert p.evaluate(position) == start
    ammo = el('#pulseAmmo')
    key('r')
    expect(el('#pulse')).to_be_visible()
    expect(ammo).to_have_text('30')
    assert p.evaluate(position) == start
    key('v')
    assert p.evaluate("campus.state.game==='multi'")
    key('r')
    expect(el('#pulse')).to_be_visible()
    assert p.evaluate(position) == start
    assert el('#blaster').evaluate("c => !!c.getContext('webgl2')")
    sound = el('#pulseSound')
    el('#menuBtn').click()
    expect(el('#travelMenu')).to_be_hidden()
    was_on = sound.get_attribute('aria-pressed') == 'true'
    sound.click()
    expect(sound).to_have_attribute('aria-pressed', 'false' if was_on else 'true')
    key('Escape')

    # The walkthrough opens facing a blank surface. Keep the cursor centred.
    count = p.evaluate('renderer.stats.marks')
    p.mouse.click(p.viewport_size['width'] / 2, p.viewport_size['height'] / 2)
    p.wait_for_function('n => renderer.stats.marks > n', arg=count)
    assert p.evaluate("campus.state.mode === 'walk'")
    count = p.evaluate('renderer.stats.marks')
    expect(ammo).to_have_text('29')
    key('r')
    expect(el('#reloadLabel')).to_have_text('换弹中')
    key('r')
    p.mouse.click(p.viewport_size['width'] / 2, p.viewport_size['height'] / 2)
    expect(ammo).to_have_text('30', timeout=10000)
    expect(el('#pulse')).to_be_visible()
    assert p.evaluate(position) == start
    assert p.evaluate('renderer.stats.marks') == count
    p.mouse.down()
    try:
        p.wait_for_function('n => renderer.stats.marks >= n + 2', arg=count)
    finally:
        p.mouse.up()
    count = p.evaluate('renderer.stats.marks')
    p.keyboard.down('d')
    try:
        p.wait_for_function('([x,y]) => Math.hypot(campus.state.player.x-x, campus.state.player.y-y) > .25', arg=start)
    finally:
        p.keyboard.up('d')
    assert p.evaluate('renderer.stats.marks') >= count
    p.mouse.down(button='right')
    p.wait_for_function("campus.state.camera.fov < .9")
    p.mouse.up(button='right')
    p.wait_for_function("campus.state.camera.fov > 1.05")
    assert p.evaluate("""['scene','blaster'].every(id=>
        document.getElementById(id).getContext('webgl2').getError()===0)""")

    for code, slot in [('2',2),('3',3),('4',3),('g',3),('p',3),('1',1)]:
        key(code)
        assert p.evaluate('campus.state.slot')==slot
        assert p.evaluate("campus.state.mode==='walk' && campus.state.pulse")
        assert not p.locator('dialog[open]').count()
    for item in [2,3]:
        key(str(item))
        p.mouse.click(512,310)
        p.wait_for_function('i=>campus.state.arena.effects.some(e=>e.item===i && e.t>.8)',arg=item,timeout=5000)
        expect(el('#itemInfo')).to_contain_text('冷却')
        p.mouse.click(512,310)
        assert p.evaluate('i=>campus.state.arena.effects.filter(e=>e.item===i).length',item)==1
    assert p.evaluate("document.getElementById('scene').getContext('webgl2').getError()===0")
    key('v')
    expect(el('#pulse')).to_be_visible()
    key('l')
    el('#exitBattle').click()
    expect(el('#frontMenu')).to_be_visible()
    assert el('[data-game=explore]').count()==0
    assert p.evaluate("campus.state.game==='menu' && !campus.state.pulse")


def mobile(p):
    expect(p.locator('#mini')).to_be_visible()
    radar, menu, belt = (p.locator(selector).bounding_box() for selector in ('#mini','#menuBtn','#belt'))
    assert radar['x']<25 and radar['y']<25
    assert radar['y']+radar['height']<=menu['y']
    assert radar['x']+radar['width']<=belt['x']
    p.locator('#mini').tap()
    expect(p.locator('#map')).to_be_visible()
    expect(p.locator('#warp')).to_be_hidden()
    p.locator('#mapClose').tap()
    expect(p.locator('#map')).to_be_hidden()
    count = p.evaluate('renderer.stats.marks')
    p.locator('#pulseFire').tap()
    p.wait_for_function('n => renderer.stats.marks > n', arg=count)
    p.locator('#pulseReload').tap()
    expect(p.locator('#reloadLabel')).to_have_text('换弹中')
    expect(p.locator('#pulseAmmo')).to_have_text('30', timeout=10000)
    p.locator('[data-slot="3"]').tap()
    p.locator('#pulseFire').tap()
    expect(p.locator('#itemInfo')).to_contain_text('冷却')
    p.locator('#menuBtn').tap()
    p.locator('#pauseBtn').tap()
    expect(p.locator('#returnHome')).to_be_hidden()
    p.locator('#manageBattleRoom').tap()
    p.locator('#exitBattle').tap()
    expect(p.locator('#frontMenu')).to_be_visible()
    expect(p.locator('#pulse')).to_be_hidden()
    assert not p.locator('[data-game=explore]').count()
    p.locator('[data-game=multi]').tap()
    p.locator('#roomClose').tap()
    p.evaluate("Object.assign(campus.state.player,{x:-398.35,y:-420,z:0})")
    expect(p.locator('#battleBoard')).to_be_visible()
    assert p.evaluate("campus.state.mode==='walk'")
    p.locator('#battleBoard').tap()
    expect(p.locator('#battleDrive')).to_be_visible()
    expect(p.locator('#action')).to_have_text('刹车')
    expect(p.locator('#action')).to_be_visible()
    expect(p.locator('#pulseFire')).to_be_hidden()
    p.locator('#battleExitCar').tap()
    expect(p.locator('#pulseFire')).to_be_visible()
    assert p.evaluate("campus.state.pulse && campus.state.mode==='walk'")


if __name__ == '__main__':
    if len(sys.argv) > 1:
        url = sys.argv[1]
    else:
        server = ThreadingHTTPServer(('127.0.0.1', 0), Quiet)
        Thread(target=server.serve_forever, daemon=True).start()
        url = f'http://127.0.0.1:{server.server_port}/'
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome', headless=True, args=[
            '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'])
        for test, width, height in [(desktop, 1024, 620), (mobile, 390, 844)]:
            p = browser.new_page(viewport=dict(width=width, height=height),
                                 has_touch=test is mobile, is_mobile=test is mobile)
            errors = []
            p.on('pageerror', lambda e: errors.append(str(e)))
            p.goto(urljoin(url, '?play=pulse'), wait_until='domcontentloaded', timeout=90000)
            p.wait_for_function('window.campus?.ready && campus.loadedMs', timeout=90000)
            expect(p.locator('#pulse')).to_be_visible()
            test(p)
            assert not errors, errors
            print('Pulse', test.__name__, 'OK', flush=True)
            p.close()
        browser.close()
