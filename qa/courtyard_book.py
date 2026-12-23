"""Test the fold-out book without bypassing the normal proximity and aim checks."""
import argparse
from pathlib import Path
from interior_views import launch, pose, server, sync_playwright
from interiors import Walk


def run(p, url, world, out):
    errors=[]
    p.on('pageerror', lambda e: errors.append(str(e)))
    w=Walk(p,out)
    p.goto(url+('?quality=high' if world else '?quality=high&view=visit-east'),wait_until='domcontentloaded')
    w.wait('window.campus?.ready && campus.loadedMs',timeout=90000)
    if world:
        p.click('[data-game="world"]')
        p.click('#newGame')
        w.wait('campus.state.world?.hud')
    w.ev("""()=>{
      const t=SJTUInteriors.sites.find(t=>t.id==='east');
      Object.assign(campus.state.player,t.world(10.846,-17.112,.12),{yaw:t.yaw(-Math.PI/2)})
    }""")
    w.wait("campus.state.interiors.scene?.site.id==='east'",timeout=20000)
    w.init()
    w.face(9.919,-17.112,-.87)
    print('focus',w.ev('[at(),action(),site().courtyardBook]'),errors,flush=True)
    w.shot('aim')
    w.use('翻开立体书',260)
    w.wait('site().courtyardBook.open>0',timeout=2500)
    w.use('合上立体书')
    w.wait('site().courtyardBook.open===0',timeout=2500)
    w.key('h')
    p.add_style_tag(content='#hint,#roomNotice,#interiorPrompt,#interiorToast,#tourVehicle{display:none!important}')
    def macro(a):
        w.ev('a=>{campus.cam.view=()=>({...a})}',pose(a))
        p.wait_for_timeout(75)
    macro([10.199,-17.215,1.067,9.923,-17.112,.649,.562])
    w.shot('closed')
    w.use('翻开立体书',390)
    w.shot('opening')
    w.wait('site().courtyardBook.open===1',timeout=3000)
    w.shot('above')
    macro([10.291,-17.082,.816,9.89,-17.112,.721,.667])
    w.shot('spread')
    macro([10.17,-17.195,.711,9.864,-17.115,.696,.413])
    w.shot('courtyard')
    w.use('合上立体书')
    w.wait('site().courtyardBook.open===0',timeout=3000)
    assert not w.ev('renderer.stats.failed.length || scene.getContext("webgl2").getError()')
    assert not errors,errors
    print('book open / reverse / reopen / close passed',flush=True)


if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('tag')
    ap.add_argument('--url')
    ap.add_argument('--file')
    args=ap.parse_args()
    url=Path(args.file).resolve().as_uri() if args.file else args.url or server('build/pages')
    with sync_playwright() as pw:
        browser=launch(pw)
        p=browser.new_page(viewport=dict(width=1280,height=720))
        run(p,url,Path('web/world.js').exists(),Path('build/interiors')/args.tag)
        browser.close()
