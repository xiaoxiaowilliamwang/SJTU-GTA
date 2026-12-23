"""Exercise real camera input through a doorway, at a display and seated in East Middle Hall."""
import argparse
import math
from pathlib import Path
from interior_views import launch, server, sync_playwright
from interiors import Walk


def route(p, url, world, touch, out):
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.on('console', lambda m: errors.append(m.text) if m.type=='error' else None)
    w = Walk(p, out / ('touch' if touch else 'desktop'))
    p.goto(url + ('?quality=low' if world else '?quality=low&view=visit-east'),
           wait_until='domcontentloaded', timeout=120000)
    w.wait('window.campus?.ready && campus.loadedMs', timeout=90000)
    if world:
        p.click('[data-game="world"]')
        p.click('#newGame')
        w.wait("campus.state.world?.hud")
        # Transfer only to the outside of the building. Walk through the door with controls.
        w.ev("""()=>{
          const t=SJTUInteriors.sites.find(t=>t.id==='east'),[,x,y,a]=t.entry;
          Object.assign(campus.state.player,t.world(x,y,.045),{yaw:t.yaw(a)})
        }""")
    w.wait("campus.state.interiors.scene?.site.id==='east'",timeout=18000)
    w.init()
    cdp = p.context.new_cdp_session(p)
    def finger(kind, i=0):
        points = [dict(x=90+i*19,y=399+i*3,id=1)] if kind!='touchEnd' else []
        cdp.send('Input.dispatchTouchEvent', dict(type=kind,touchPoints=points))
    def drag(label, continuing=False):
        w.wait('Math.abs(s.player.yaw-s.camera.yaw)<.001')
        yaw, pitch = w.ev('[s.camera.yaw,s.camera.pitch]')
        if touch:
            if not continuing:
                finger('touchStart')
            for i in range(1,11):
                finger('touchMove',i)
                p.wait_for_timeout(36)
            finger('touchEnd')
        else:
            assert w.ev("document.pointerLockElement===scene"),label
            p.mouse.move(920,415,steps=9)
        p.wait_for_timeout(220)
        diff, tilt = w.ev('([a,b])=>[s.camera.yaw-a,s.camera.pitch-b]', [yaw,pitch])
        print(label, 'turn',round(math.degrees(diff),1),'pitch',round(math.degrees(tilt),1),flush=True)
        assert diff>(1.35 if touch else .24) and tilt<-.026, (label,diff,tilt)
        assert w.ev("Math.abs(s.camera.yaw-s.player.yaw)<.001 && s.interiors.inside")
        w.shot(label)
        if not touch:
            p.mouse.move(625,360,steps=8)
    def arrow(code, sign, amount):
        x,y,a = w.ev("[s.player.x,s.player.y,s.player.yaw]")
        p.keyboard.down(code)
        try:
            w.wait('([a,k,d])=>(s.camera.yaw-a)*k>d',arg=[a,sign,amount],timeout=6500)
        finally:
            p.keyboard.up(code)
        assert w.ev('([x,y])=>Math.hypot(s.player.x-x,s.player.y-y)<.002',[x,y])
    try:
        w.walk((11.8,-2.32))
        w.face(11.8,-4)
        w.open('东中院')
        if touch:
            finger('touchStart')
        w.walk((11.8,-6.65))
        assert w.ev('s.interiors.inside')
        if world:
            assert w.ev('s.holstered')
        if not touch:
            p.mouse.click(625,360)
            w.wait('document.pointerLockElement===scene',timeout=4000)
        drag('threshold',continuing=touch)
        arrow('ArrowRight',1,math.pi)
        arrow('ArrowLeft',-1,math.pi)
        w.walk((9.02,-7.07))
        w.face(8.89,-8.7)
        w.wait("action()?.includes('查看自习空位')",timeout=3000)
        if world:
            assert w.ev('s.interiors.handsBusy')
        drag('display')
        w.walk((11.8,-8.85))
        if touch:
            # Keep one finger on the left pad while a separate contact turns.
            w.face(11.8,-13)
            pad=p.locator('#move').bounding_box()
            left=dict(x=pad['x']+.5*pad['width'],y=pad['y']+.23*pad['height'],id=1)
            x,y,yaw=w.ev('[s.player.x,s.player.y,s.player.yaw]')
            for i in range(9):
                cdp.send('Input.dispatchTouchEvent',dict(type='touchStart' if i==0 else 'touchMove',
                         touchPoints=[left,dict(x=174+i*10,y=404,id=2)]))
                p.wait_for_timeout(30)
            finger('touchEnd')
            p.wait_for_timeout(130)
            assert w.ev('([x,y,a])=>Math.hypot(s.player.x-x,s.player.y-y)>.27 && s.camera.yaw-a>.51',[x,y,yaw])
            rest=w.ev('[s.player.x,s.player.y,s.player.yaw]')
            p.wait_for_timeout(210)
            assert rest==w.ev('[s.player.x,s.player.y,s.player.yaw]')
        w.walk((11.8,-14.02),(11.81,-16.64),(10.387,-16.39))
        w.face(8.78,-16.81,-.4)
        w.use('坐下休息',550)
        assert w.ev('s.interiors.seated')
        drag('sofa')
        arrow('ArrowLeft',-1,.5)
        w.use('起身',440)
        assert not w.ev('s.interiors.seated')
        drag('standing')
        w.key('m')
        w.wait("document.getElementById('map').open && !document.pointerLockElement")
        before = w.ev('s.player.yaw')
        p.keyboard.down('ArrowRight')
        p.wait_for_timeout(280)
        p.keyboard.up('ArrowRight')
        assert before==w.ev('s.player.yaw')
        w.key('Escape')
        w.wait("!document.querySelector('dialog[open]')")
        if not touch:
            p.mouse.click(625,360)
            w.wait('document.pointerLockElement===scene')
        drag('after-map')
        if world:
            assert w.ev("s.holstered && +document.getElementById('pulseAmmo').textContent===30")
        else:
            assert w.ev("!s.world && !s.pulse && !window.createPulseGame")
        # A basket occupies both hands. Looking should work until "inspect"
        # deliberately routes the same gesture to the package instead.
        if world:
            w.ev("""()=>{
              const t=SJTUInteriors.sites.find(t=>t.id==='market');
              s.interiors.reset();
              Object.assign(s.player,t.world(0,-5.346,.075),{yaw:t.yaw(0)})
            }""")
        else:
            w.key('g')
            p.click('#doors [data-site="market"]')
        w.wait("site()?.site.id==='market'",timeout=16000)
        w.walk((0,-1.726))
        w.face(0,0)
        w.open('教育超市')
        w.walk((0,2.331),(-1.329,2.414))
        w.face(-2.311,1.31,-.638)
        w.use('取购物篮')
        assert w.ev("s.interiors.carrying")
        if not touch and not w.ev('document.pointerLockElement'):
            p.mouse.click(625,360)
            w.wait('document.pointerLockElement===scene',timeout=3500)
        drag('basket')
        w.walk((-3.847,2.654))
        w.face(-3.847,3.749,-.398)
        w.wait("action()?.includes('拿取面包')",timeout=3000)
        w.key('c')
        w.wait('s.interiors.examining',timeout=2500)
        yaw,angle = w.ev('[s.player.yaw,site().merch.angle]')
        if touch:
            finger('touchStart')
            for i in range(1,11):
                finger('touchMove',i)
                p.wait_for_timeout(30)
            finger('touchEnd')
        else:
            p.mouse.move(920,415,steps=9)
        w.wait('a=>Math.abs(site().merch.angle-a)>.5',arg=angle,timeout=2500)
        assert w.ev('s.player.yaw')==yaw
        w.shot('inspect')
        w.key('c')
        w.wait('!s.interiors.examining',timeout=2300)
        if not touch:
            p.mouse.move(625,360,steps=8)
        drag('after-inspect')
        if world:
            assert w.ev("s.holstered && +document.getElementById('pulseAmmo').textContent===30")
        assert not errors,errors
        assert w.ev("!renderer.stats.failed.length && !scene.getContext('webgl2').getError()")
    except Exception:
        print('failure',w.ev('[at(),action(),s.player.yaw,document.body.className]'),errors)
        w.shot('failure')
        raise


def main():
    ap=argparse.ArgumentParser()
    ap.add_argument('tag')
    ap.add_argument('--url')
    ap.add_argument('--file')
    args=ap.parse_args()
    url=Path(args.file).resolve().as_uri() if args.file else args.url or server('build/pages')
    world=Path('web/world.js').exists()
    with sync_playwright() as pw:
        browser=launch(pw)
        for touch in (False,True):
            p=browser.new_page(viewport=dict(width=390,height=844) if touch else dict(width=1280,height=720),
                               has_touch=touch,is_mobile=touch)
            route(p,url,world,touch,Path('build/interiors')/args.tag)
            p.close()
        browser.close()


if __name__=='__main__':
    main()
