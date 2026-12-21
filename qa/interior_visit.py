"""Common keyboard runner for enterable shops and dining halls."""
from pathlib import Path
import argparse, json
from interiors import Walk
from interior_views import server, launch, sync_playwright

def resume(w,*,inside=True):
    p=w.p
    conditions=w.ev("[s.time,s.rain]")
    title=w.ev("site().site.id==='market'?'教育超市 · 交大二店':site().site.title")
    assert w.ev("s.world.save()")
    w.key('Escape')
    p.click('#returnHome')
    assert w.ev("!s.interiors.scene && !s.world && s.game==='menu'")
    p.reload(wait_until='domcontentloaded')
    w.wait("window.campus?.ready && campus.loadedMs",timeout=90000)
    p.click('[data-game="world"]')
    assert w.ev("savePlace.textContent")==title
    assert w.ev("saveSky.textContent")==conditions[0]+(' · 阴雨' if conditions[1] else ' · 晴')
    p.wait_for_timeout(300)
    w.shot('checkpoint')
    p.click('#continueGame')
    w.init()
    assert w.ev("site().walkable(at().x,at().y,at().z) && !s.interiors.seated")
    assert w.ev('!!s.interiors.inside')==inside
    assert w.ev("[s.time,s.rain]")==conditions

def run_visit(route,site,view,start=None,extend=None):
    ap=argparse.ArgumentParser()
    ap.add_argument('tag')
    ap.add_argument('--directory',default='build/pages')
    ap.add_argument('--world',action='store_true')
    ap.add_argument('--reload',action='store_true')
    ap.add_argument('--repeat',default=1,type=int)
    ap.add_argument('--time',default='08:00')
    ap.add_argument('--rain',action='store_true',help='Use rain on a single visit or repeated route')
    ap.add_argument('--cycle',action='store_true',help='Walk at 08:00, 17:30, 20:00, rainy noon, 08:00')
    ap.add_argument('--quality',default='high')
    if extend:extend(ap)
    args=ap.parse_args()
    if args.reload:args.world=True
    if callable(site):site=site(args)
    if callable(view):view=view(args)
    file=getattr(args,'file',None)
    url=Path(file).resolve().as_uri() if file else args.directory if args.directory.startswith('http://127.0.0.1:') else server(args.directory)
    with sync_playwright() as pw:
        b=launch(pw)
        p=b.new_page(viewport=dict(width=1280,height=720),has_touch=getattr(args,'touch',False))
        if getattr(args,'probe',None):p.add_init_script(args.probe)
        # The frame loop reports caught errors through console.error and
        # the loading screen, so those failures do not emit "pageerror".
        p.add_init_script("""(()=>{
           const report=console.error;
           window.frameErrors=[];
           console.error=function(...args){
             for(const a of args)if(a instanceof Error)window.frameErrors.push(a.stack);
             report.apply(console,args);
           }
        })()""")
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.on('console',lambda msg:print('Browser',msg.text[:400],flush=True)
             if msg.type in ('warning','error') and ('INVALID_' in msg.text or msg.type=='error') else None)
        w=Walk(p,Path('build/interiors')/args.tag)
        try:
            p.goto(url+'?quality='+args.quality+('' if args.world else '&view='+view),wait_until='domcontentloaded')
            w.wait("window.campus?.ready && campus.loadedMs",timeout=90000)
            if args.world:
                p.click('[data-game="world"]')
                p.click('#newGame')
                w.wait("campus.state.world?.hud && campus.state.npcs?.length===38")
            if start:start(w,args,site)
            w.wait("id=>campus.state.interiors.scene?.site.id===id",arg=site,timeout=8000)
            w.init()
            cdp=p.context.new_cdp_session(p)
            runs=[]
            for i in range(args.repeat):
                w.conditions(args,i)
                w.begin()
                route(w,args,i)
                w.report('route'+str(i+1))
                cdp.send('HeapProfiler.collectGarbage')
                runs.append(w.ev("""()=>({heap:performance.memory.usedJSHeapSize/1048576,
                  parts:site().parts.length,people:site().people.length,actions:site().actions.length,
                  seats:site().seats.length,gpu:renderer.stats.interiors.bytes/1048576})"""))
                print(runs[-1],flush=True)
                assert all(runs[0][k]==runs[-1][k] for k in ['parts','people','seats','actions','gpu'])
                (w.out/'runs.json').write_text(json.dumps(runs,indent=2))
            errors.extend(w.ev("window.frameErrors||[]"))
            assert not errors,errors
        except Exception:
            print('\\n'.join(w.ev('window.frameErrors||[]')))
            print(errors,w.ev("""()=>typeof at!=="undefined" && [at(),action(),site()?.people.filter(t=>!t.seat).map(t=>[t.x,t.y,t.z,t.phase]),
            site()?.cafe?.tray,site()?.cafe?.order?.line.map(n=>n.id||n.phase||'player'),s.world?.progress.data.money,s.world?.progress.data.bag,renderer.stats.interiors]"""))
            w.shot('failure')
            raise
        finally:
            b.close()
