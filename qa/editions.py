"""Exercise both GTA entries in a new browser profile, including save isolation."""
from pathlib import Path
from interior_views import launch, server, sync_playwright
import argparse

def check(p, url, tour):
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    def visit(link):
        p.goto(link,wait_until='domcontentloaded',timeout=120000)
        p.wait_for_function('window.campus?.ready',timeout=120000)
        assert not p.evaluate("renderer.stats.failed.length || scene.getContext('webgl2').getError()")
        print('Ready',p.title(),p.url,p.evaluate('campus.state.game'),flush=True)
    def wait(s):
        p.wait_for_function(s, timeout=20000)
    key=p.keyboard.press
    out=Path('build/verified')
    out.mkdir(exist_ok=True,parents=True)
    visit(url+'?view=visit-east&play=explore')
    assert p.evaluate("campus.state.game==='menu'&&!campus.state.pulse")
    assert p.locator('[data-game]').evaluate_all("els=>els.map(e=>e.dataset.game)")==['world','multi']
    p.click('[data-game=world]')
    p.click('#newGame')
    wait("campus.state.game==='world' && campus.state.interiors.scene?.site.id==='dining1' && campus.state.world?.hud")
    assert p.evaluate("campus.state.pulse && campus.state.world.progress.data.tracked==='umbrella'")
    key('Tab')
    p.wait_for_selector('#inventory')
    p.click('[data-page=quests]')
    p.screenshot(path=out/'story.jpg')
    key('Tab')
    key('Escape')
    p.click('#saveGame')
    assert '已保存' in p.inner_text('#pauseNotice')
    p.click('#returnHome')
    wait("campus.state.game==='menu' && !campus.state.world && !campus.state.pulse")
    visit(url)
    p.click('[data-game=world]')
    p.click('#continueGame')
    wait("campus.state.game==='world' && campus.state.world?.progress.data.tracked==='umbrella'")
    print('Story, save, continue OK',flush=True)
    key('Escape')
    p.click('#returnHome')
    p.click('[data-game=multi]')
    p.wait_for_selector('#room')
    p.click('#roomClose')
    assert p.evaluate("campus.state.pulse&&!campus.state.world&&!campus.state.room.active")
    key('v')
    key('m')
    assert p.is_hidden('#warp') and p.inner_text('#mapTitle')=='对战地图'
    key('m')
    p.click('#pulseFire',force=True) if p.is_visible('#pulseFire') else p.mouse.click(500,345)
    wait("Number(document.querySelector('#pulseAmmo').textContent)<30")
    p.screenshot(path=out/'battle.jpg')
    print('Independent battle, map, shooting OK',flush=True)
    if tour:
        visit(tour+'?view=visit-main')
        wait("campus.state.game==='explore' && campus.state.interiors.scene?.site.id==='main'")
        assert p.evaluate("!window.WorldSave && !window.createPulseGame && !window.createWorld && !campus.state.pulse && !!localStorage.getItem('sjtu.world.save')")
        key('v')
        assert p.evaluate("campus.state.game==='explore' && !campus.state.pulse")
        visit(tour+'?play=multi#room=ABCDE23457')
        assert p.url.startswith(url+'?play=multi#room=') and p.is_visible('#room')
        assert p.input_value('#roomCode')=='ABCDE23457'
        print('Separate tour, save isolation, legacy invite OK',flush=True)
    assert not errors,errors

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--url')
    parser.add_argument('--tour')
    args=parser.parse_args()
    with sync_playwright() as pw:
        b=launch(pw)
        try:
            check(b.new_page(viewport=dict(width=1200,height=740)),args.url or server('build/pages'),args.tour)
        finally:b.close()
