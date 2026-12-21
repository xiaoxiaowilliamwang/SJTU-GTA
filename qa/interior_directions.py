"""GTA waypoint selection never teleports, consumes a quest, or starts auto-follow."""
import argparse
from pathlib import Path
from interiors import Walk
from interior_views import server, launch, sync_playwright

def directions(w):
    p=w.p
    ev=w.ev
    p.click('[data-game="world"]')
    p.click('#newGame')
    w.wait('campus.state.world?.hud && campus.state.interiors.scene?.site.id==="dining1"')
    w.init()
    ev("""()=>{
      window.interact=s.world.interactions;
      window.goal=()=>interact.objective();
      window.progress=s.world.progress.data;
      campus.clock.set('08:00');
    }""")
    original=ev('[s.player.x,s.player.y,progress.tracked]')
    def choose(name):
        p.locator('#bagList>div').filter(has_text=name).locator('button').click()
        w.wait('!document.getElementById("inventory").open')
    w.key('Tab')
    p.click('[data-page="shops"]')
    for width,height in [(1280,720),(390,844),(844,390),(320,568)]:
        p.set_viewport_size(dict(width=width,height=height))
        w.shot('places'+str(width))
        assert ev('inventory.scrollWidth<=inventory.clientWidth+1')
    for name,key in [('主图书馆','main'),('东中院','east'),('教育超市','market'),('一餐西侧咖啡店','coffee'),('第二餐饮大楼','dining2'),('第三餐饮大楼','dining3'),('第四餐饮大楼','dining4'),('捭阖塘咖啡店','lotus'),('麦肯','burger')]:
        choose(name)
        assert ev('id=>interact.destination===id',key)
        assert ev('[s.player.x,s.player.y,progress.tracked]')==original
        assert ev('!s.route?.length')
        if key in ['main','east','market','coffee','dining2','dining3','lotus','dining4']:
            assert ev('goal().road?.length>1')
        if key=='main':
            w.shot('narrow')
            assert ev('objective.scrollWidth<=objective.clientWidth+1&&objective.scrollHeight<=objective.clientHeight+1')
        p.set_viewport_size(dict(width=1280,height=720))
        if key=='east':
            assert ev("goal().remaining>650 && goal().next.x<s.player.x && goal().target.x>s.player.x")
            w.shot('guide')
            w.key('m')
            w.wait('document.getElementById("map").open')
            w.shot('map')
            assert ev("""()=>[s.player,goal().target,goal().door].every(t=>
                Math.abs(t.x-campus.map.cx)*campus.map.scale<atlas.clientWidth/2 &&
                Math.abs(t.y-campus.map.cy)*campus.map.scale<atlas.clientHeight/2)""")
            p.click('#mapClose')
        p.click('#objective')
        w.wait('inventory.open')
    choose('麦肯')
    assert ev('!interact.destination&&progress.tracked==="umbrella"')
    w.key('Tab')
    p.click('[data-page="shops"]')
    choose('第一餐饮大楼')
    assert ev("goal().place==='canteen'")
    w.walk((-5.25,-17.6),(-5.25,-1.61))
    w.face(-5.25,-.16)
    w.shot('door')
    w.open('一餐南门 · 左')
    w.walk((-5.25,3.63))
    assert ev('s.interiors.inside&&!interact.destination&&progress.tracked==="umbrella"')
    w.key('Tab')
    p.click('[data-page="shops"]')
    assert p.locator('#bagList>div').filter(has_text='已到达').count()==1
    choose('东中院')
    assert ev("interact.destination==='east'")
    w.key('Tab')
    p.click('[data-page="quests"]')
    choose('书包也要自习')
    assert ev("!interact.destination&&progress.tracked==='seat'&&goal().place==='seat'")
    assert ev("goal().aisle&&goal().leaving==='dining1'")
    w.key('m')
    w.wait('floorCanvas.clientWidth>0')
    w.shot('exit')
    w.key('m')
    w.walk((-5.25,1.36))
    w.face(-5.25,-.16)
    w.open('一餐南门 · 左')
    w.walk((-5.25,-2.07))
    assert ev("!s.interiors.inside&&progress.tracked==='seat'&&goal().target.quest==='seat'&&goal().road.length>1")
    print('Desktop, mobile, walking graph, manual cancellation, automatic arrival and quest resumption passed.')

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument('tag')
    ap.add_argument('--directory',default='build/pages')
    ap.add_argument('--file')
    args=ap.parse_args()
    url=Path(args.file).resolve().as_uri() if args.file else server(args.directory)
    with sync_playwright() as pw:
        b=launch(pw)
        p=b.new_page(viewport=dict(width=1280,height=720))
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        w=Walk(p,Path('build/interiors')/args.tag)
        try:
            p.goto(url,wait_until='domcontentloaded')
            w.wait("window.campus?.ready && campus.loadedMs",timeout=90000)
            directions(w)
            assert not errors,errors
        except Exception:
            print(errors)
            w.shot('failure')
            raise
        finally:
            b.close()

if __name__=='__main__':
    main()
