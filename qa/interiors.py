"""Walk the live campus with keyboard events. Never move the player through a wall."""
from pathlib import Path
import argparse, json, math
from interior_views import server, launch, sync_playwright
from playwright.sync_api import expect

class Walk:
    def __init__(self,p,out):
        self.p=p
        self.capture=self.out=out
        self.out.mkdir(parents=True,exist_ok=True)
        self.key=p.keyboard.press
        self.ev=p.evaluate
        self.wait=p.wait_for_function

    def init(self):
        self.wait('window.campus?.ready && campus.loadedMs', timeout=90000)
        self.ev("""() => {
           window.s=campus.state;
           window.site=()=>s.interiors.scene;
           window.at=()=>site()?.site.local(s.player.x,s.player.y,s.player.z);
           window.action=()=>s.interiors.current()?.label;
           window.face=(x,y,tilt=-.05)=>{
             let p=at();
             campus.turn(Math.atan2(x-p.x,y-p.y)-site().site.origin[2]-s.player.yaw,s.camera.pitch-tilt);
           };
           window.trace=[];
           window.tracing=false;
           let previous;
           const tick=t=>{
             if(tracing && previous){
               const p=window.worldTrace?s.player:at();
               trace.push([t-previous,p?.x,p?.y,p?.z,performance.memory?.usedJSHeapSize/1048576]);
             }
             previous=t;
             requestAnimationFrame(tick);
           };
           requestAnimationFrame(tick);
        }""")
        self.wait('site()',timeout=5000)

    def conditions(self,args,i):
        series=[('08:00',False),('17:30',False),('20:00',False),('12:00',True),('08:00',False)]
        time,rain=series[i%len(series)] if args.cycle else (args.time,getattr(args,'rain',False))
        self.ev("([t,r])=>{campus.clock.set(t);campus.weather.setRain(r)}",[time,rain])
        self.capture=self.out/f'visit{i+1}' if args.cycle else self.out
        self.capture.mkdir(parents=True,exist_ok=True)
        if args.cycle:
            observed=self.ev("({time:s.time,rain:!!s.rain,quality:s.quality,game:s.game})")
            assert observed['time']==time and observed['rain']==rain
            (self.capture/'conditions.json').write_text(json.dumps(observed))
        print('Visit',i+1,time,'rain' if rain else 'clear',flush=True)

    def shot(self,name):
        self.p.wait_for_timeout(120)
        self.p.screenshot(path=str(self.capture/(name+'.jpg')), quality=92)

    def face(self,x,y,pitch=-.05):
        self.ev("([x,y,pitch])=>face(x,y,pitch)",[x,y,pitch])
        self.p.wait_for_timeout(55)

    def use(self,label,delay=150):
        self.wait("label=>action()?.includes(label)",arg=label,timeout=2100)
        self.key('e')
        self.p.wait_for_timeout(delay)

    def walk(self,*path,run=True):
        for point in path:
            x,y=point[:2]
            self.face(x,y,point[2] if len(point)>2 else -.06)
            k=self.p.keyboard
            if run:k.down('Shift')
            k.down('w')
            try:
                self.wait("""([x,y])=>{
                  const p=at();
                  if(Math.hypot(p.x-x,p.y-y)<.135)return true;
                  face(x,y,s.camera.pitch);
                  return false;
                }""",arg=[x,y],timeout=12000)
            except Exception:
                print("Stopped en route to",x,y)
                raise
            finally:
                k.up('w')
                if run:k.up('Shift')

    def open(self,label):
        if not (self.ev("action()") or "").startswith("关门 · "+label):
            self.use('开门 · '+label,950)
        self.wait("name=>site().doors.find(d=>d.name===name).t>.995",arg=label,timeout=1900)

    def lounge(self):
        self.walk((13.47,-15.44))
        self.face(14.76,-15.29,-.43)
        self.use('取杯接水',430)
        self.shot('pour')
        self.use('喝水')
        assert self.ev("site().water.drinks===1")
        self.walk((11.81,-16.64),(10.387,-16.39))
        self.face(8.78,-16.81,-.4)
        self.use('坐下休息')
        assert self.ev("s.interiors.seated")
        self.shot('sofa')
        self.use('起身')
        self.walk((11.80,-17.72))

    def equipment(self):
        self.walk((5.189,-41.918))
        self.face(6.11,-41.891,-.5)
        self.use('开启教学屏')
        assert self.ev('site().rooms.room.media===1')
        self.face(6.11,-43.05,-.35)
        self.use('下一页')
        assert self.ev('site().lesson===1')
        self.walk((5.28,-39.139))
        self.face(4,-38.14)
        self.use('拉上窗帘',1470)
        assert self.ev('site().rooms.room.curtain===1')
        self.shot('curtain')
        self.walk((5.32,-45.926))
        self.face(5.29,-46.98,-.29)
        self.use('关灯')
        self.face(7.74,-42.04,.052)
        self.shot('dim')
        assert self.ev('site().rooms.room.light===0')
        self.face(5.29,-46.98,-.29)
        self.use('开灯')
        self.walk((5.29,-44.03))

    def east(self,devices=False):
        self.walk((-18,7.19),(-5,5.98),(8.99,.6),(11.8,-2.32))
        self.face(11.8,-4)
        self.shot('entry')
        self.open('东中院')
        self.walk((11.8,-6.65),(9.02,-7.07))
        self.face(8.89,-8.7)
        self.shot('screen')
        self.use('查看自习空位')
        self.walk((11.8,-8.85),(11.8,-14.02))
        if devices:self.lounge()
        self.walk((11.8,-27.95))
        self.face(11.8,-32,.26)
        self.shot('stairs')
        self.walk((11.8,-33.37,.2),(11.8,-39.82,.2))
        assert abs(self.ev('at().z')-4.1)<.05
        self.shot('landing')
        self.walk((11.8,-49.28),(6.12,-48.84))
        self.face(6.12,-47.15)
        self.shot('door')
        self.open('1-201')
        self.walk((6.12,-46.18),(5.32,-44.03))
        self.face(-2,-42.45,-.18)
        self.shot('room')
        if devices:self.equipment()
        self.walk((3.84,-44.03))
        self.face(3.84,-43.16,-.71)
        self.use('坐下自习')
        assert self.ev("site().seated?.owner==='player' && s.interiors.eyeOffset<-.33")
        self.p.wait_for_timeout(230)
        self.shot('seat')
        self.key("Space")
        self.key("1")
        self.key("3")
        assert self.ev("s.mode==='walk' && s.interiors.seated && Math.abs(at().z-4.1)<.001")
        self.use('起身')
        assert self.ev("!s.interiors.seated && site().walkable(at().x,at().y,at().z)")
        self.walk((5.32,-44.03),(6.12,-46.18),(6.12,-49.28),(11.8,-49.28),(11.8,-39.27))
        self.face(11.8,-31,-.45)
        self.shot('return')
        self.walk((11.8,-33.45,-.4),(11.8,-27.16,-.4),(11.8,-5.35),(11.8,-1.41),
                  (8.94,.6),(-5,5.98),(-18,7.19),(-30,8.21))
        assert self.ev('!s.interiors.inside && at().z<.2')
        self.shot('outside')

    def begin(self,world=False):
        self.ev('w=>{window.trace=[];window.tracing=true;window.worldTrace=w}',world)

    def report(self,name):
        self.ev('window.tracing=false')
        a=self.ev('window.trace')
        (self.out/(name+'.json')).write_text(json.dumps(a))
        ms=sorted(x[0] for x in a)
        if not ms:return
        print(name,len(a),'frames',round(1000*len(a)/sum(ms),2),'fps',
              'p95',round(ms[math.ceil(.95*len(ms))-1],2),'max',round(ms[-1],2),
              'heap',round(a[0][-1],1),round(a[-1][-1],1),flush=True)
        problems=self.ev('({glError:scene.getContext("webgl2").getError(),failed:renderer.stats.failed})')
        assert not problems['glError'] and not problems['failed'], problems

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('tag')
    parser.add_argument('--time',default='08:00')
    parser.add_argument('--cycle',action='store_true',help='Walk at 08:00, 17:30, 20:00, rainy noon, 08:00')
    parser.add_argument('--directory',default='build/pages')
    parser.add_argument('--repeat',type=int,default=1)
    parser.add_argument('--devices',action='store_true')
    args=parser.parse_args()
    url=server(args.directory)
    with sync_playwright() as pw:
        browser=launch(pw)
        p=browser.new_page(viewport={'width':1280,'height':720})
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        walk=Walk(p,Path('build/interiors')/args.tag)
        try:
            p.goto(url+'?view=w279306694&quality=high',wait_until='domcontentloaded')
            walk.init()
            cdp=p.context.new_cdp_session(p)
            runs=[]
            for i in range(args.repeat):
                walk.conditions(args,i)
                walk.begin()
                walk.east(args.devices and not i)
                walk.report('route'+str(i+1))
                cdp.send('HeapProfiler.collectGarbage')
                runs.append(walk.ev('''()=>({
                  heapMiB:performance.memory.usedJSHeapSize/1048576,parts:site().parts.length,
                  people:site().people.length,seats:site().seats.length,actions:site().actions.length,
                  gpuMiB:renderer.stats.interiors.bytes/1048576,assetErrors:renderer.stats.failed,
                  indoorMix:s.interiors.audio.indoorMix,audio:s.interiors.audio.active
                })'''))
                print(runs[-1],flush=True)
                assert all(runs[0][k]==runs[-1][k] for k in ['parts','people','seats','actions','gpuMiB'])
                (walk.out/'runs.json').write_text(json.dumps(runs,indent=2))
            assert not errors,errors
        except Exception:
            print('errors',errors,flush=True)
            walk.shot('failure')
            print(p.evaluate('typeof at !== "undefined" && [at(), s.game, action(),site()?.doors.map(d=>[d.name,d.t,d.target]),renderer.stats.interiors]'))
            raise
        finally:
            browser.close()
if __name__=='__main__': main()
