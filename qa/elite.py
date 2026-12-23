"""Play a campaign encounter with real movement, UI, GPU hit tests and a checkpoint."""
import argparse
from pathlib import Path
from interior_views import launch, server, sync_playwright


def test(p,url,out,touch):
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda m:errors.append(m.text[:400]) if m.type=='error' else None)
    ev,key=p.evaluate,p.keyboard.press
    def wait(expr,ms=6000):
        p.wait_for_function(expr,timeout=ms)
    def shot(tag):
        p.screenshot(path=out/(tag+'.jpg'),quality=94)
    def fire():
        if touch:
            p.tap('#pulseFire')
        else:
            p.mouse.click(640,360)
    def bind():
        wait("campus.state.world?.hud")
        ev("""()=>{
           window.s=campus.state;window.player=s.player;window.sim=s.world.npcs;
           window.shooter=s.npcs.find(a=>a.kind==='elite');
           window.pose=(d,side=0)=>{
             const b=1.45,x=-397+d*Math.sin(b)+side*Math.cos(b),y=-415+d*Math.cos(b)-side*Math.sin(b);
             return {x,y,z:campus.collision.floor(x,y)};
           };
           // Place the encounter on a real clear stretch of path by the statue.
           // Simulate the alert, shot, hit, cover and recovery with the live game.
           window.place=(d,delay=0)=>{
             let r=shooter;
             const home=campus.net.walk.snap([-397,-415]);
             Object.assign(r,pose(0),{yaw:1.45,home,node:home,think:delay,cooldown:0,status:'Idle',destination:null,elapsed:0});
             Object.assign(player,pose(d));
             campus.turn(Math.PI+1.45-player.yaw,s.camera.pitch+Math.atan2(.49,d))
           };
           for(const a of s.npcs)if(a!==shooter&&a.kind!=='giver')a.think=500;
        }""")
        assert ev("s.npcs.filter(a=>a.kind==='elite').length===1 && s.npcs.length===38")
    def menu():
        key('Escape')
        p.click('#returnHome')
        wait("s.game==='menu' && !s.world && !s.npcs")
        assert p.is_hidden('#eliteAlert')
    try:
        p.goto(url,wait_until='domcontentloaded',timeout=120000)
        wait("window.campus?.ready && campus.loadedMs",120000)
        p.click('[data-game="world"]')
        p.click('#newGame')
        bind()
        assert ev("Math.hypot(shooter.x-player.x,shooter.y-player.y)>=WorldConfig.population.min")
        ev("place(12,300)")
        wait('!renderer.stats.requested&&!renderer.stats.active',120000)
        assert ev("s.hp===100 && !s.interiors.inside && !sim.rounds.length && !sim.aiming")
        shot('idle')
        ev("shooter.think=0")
        wait("sim.aiming && shooter.raise===1 && !eliteAlert.hidden && shooter.timer<.85")
        assert p.is_visible('#worldMarkers .elite') and p.is_visible('#eliteAlert')
        shot('aim')
        key('m')
        wait("document.getElementById('map').open")
        hold=ev('[shooter.timer,s.hp]')
        p.wait_for_timeout(550)
        assert hold==ev('[shooter.timer,s.hp]')
        key('Escape')
        wait('!!sim.rounds.length')
        assert ev("s.hp===100 && eliteAlert.classList.contains('incoming')")
        shot('pulse')
        wait('s.hp===88 && !sim.rounds.length && eliteAlert.hidden')
        assert not errors,errors
        wait('sim.aiming')
        wait('sim.rounds.length')
        if touch:
            pad=p.locator('#move').bounding_box()
            cdp=p.context.new_cdp_session(p)
            cdp.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=[
                dict(x=pad['x']+pad['width']*.85,y=pad['y']+pad['height']*.5,id=2)]))
        else:
            p.keyboard.down('d')
        p.wait_for_timeout(526)
        if touch:
            cdp.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
        else:
            p.keyboard.up('d')
        wait('!sim.rounds.length')
        assert ev('s.hp===88 && Math.hypot(player.x-pose(12).x,player.y-pose(12).y)>1.1')
        shot('dodge')
        ev("""()=>{
          window.cover=s.cars.find(a=>a.play&&a.hp&&a.driver==null);
          window.parking={...cover};
          Object.assign(cover,pose(6),{yaw:0});place(12)
        }""")
        p.wait_for_timeout(1800)
        assert ev("s.hp===88 && !sim.aiming && !sim.rounds.length && eliteAlert.hidden")
        shot('cover')
        ev("Object.assign(cover,parking); place(4)")
        wait('sim.aiming && shooter.raise===1')
        shot('close')
        fire()
        wait("shooter.hp===100 && !sim.aiming")
        assert ev("s.hp===88 && s.world.save() && WorldSave.read().npcs.find(x=>x.kind==='elite').hp===100")
        menu()
        p.reload(wait_until='domcontentloaded',timeout=120000)
        wait("window.campus?.ready && campus.loadedMs",120000)
        p.click('[data-game="world"]')
        p.click('#continueGame')
        bind()
        assert ev('shooter.hp===100 && s.hp===88 && !sim.rounds.length')
        assert ev("s.world.progress.accept('patrol')")
        wait('sim.aiming && shooter.raise===1')
        for hp in [75,50,25,0]:
            fire()
            wait('shooter.hp==='+str(hp),1800)
            p.wait_for_timeout(178)
        shot('defeat')
        assert ev("""()=>{
          const d=s.world.progress.data;
          return s.hp===88 && !sim.rounds.length && !sim.aiming && d.kills===1 &&
            d.rep===12 && d.money>=130 && d.money<=200 && d.quests.patrol.count===1;
        }""")
        assert ev("s.world.save() && WorldSave.read().progress.kills===1")
        menu()
        p.click('[data-game=multi]')
        p.wait_for_selector('#room')
        p.click('#roomClose')
        assert ev("!s.npcs && !s.world && s.game==='multi' && !s.arena.effects.length")
        assert p.is_hidden('#eliteAlert')
        assert ev("!renderer.stats.failed.length && !scene.getContext('webgl2').getError()")
        assert not errors,errors
        print('Touch' if touch else 'Desktop','aim, pause, shot, dodge, cover, interrupt, restore, GPU hit, reward and multiplayer isolation passed',flush=True)
    except Exception:
        shot('failure')
        print(errors,ev("""()=>[window.s?.game,window.s?.hp,window.shooter?.status,window.shooter?.hp,
          window.sim?.rounds?.length,document.querySelector('dialog[open]')?.id,window.s?.world?.progress.data.quests.patrol]"""))
        raise


if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('tag')
    ap.add_argument('--url')
    ap.add_argument('--file')
    args=ap.parse_args()
    url=Path(args.file).resolve().as_uri() if args.file else args.url or server('build/pages')
    with sync_playwright() as pw:
        b=launch(pw)
        for mobile in (False,True):
            out=Path('build/interiors')/args.tag/('touch' if mobile else 'desktop')
            out.mkdir(exist_ok=True,parents=True)
            p=b.new_page(viewport=dict(width=390,height=844) if mobile else dict(width=1280,height=720),
                         has_touch=mobile,is_mobile=mobile)
            test(p,url,out,mobile)
            p.close()
        b.close()
