"""Walk from Nanyang West Road through both public doors and both floors."""
from interior_visit import run_visit,resume


def extend(ap):
    ap.add_argument('--file')
    ap.add_argument('--touch',action='store_true')
    ap.add_argument('--width',type=int,default=1280)
    ap.add_argument('--reduce',action='store_true')


def start(w,args,site):
    if args.world:
        w.ev("""id=>{
          const s=campus.state,t=SJTUInteriors.sites.find(t=>t.id===id);
          Object.assign(s.player,t.world(-5.94,-9.809,.045),{yaw:t.yaw(0)});
          s.world.stats.energy=11;s.hp=61;
        }""",site)
    if args.width!=1280:w.p.set_viewport_size(dict(width=args.width,height=844))
    if args.reduce:w.p.emulate_media(reduced_motion='reduce')


def door(w,args,name):
    w.wait("name=>action()?.includes('门 · '+name)",arg=name,timeout=2400)
    if not w.ev("action().startsWith('关门')"):
        if args.touch:w.p.tap('#interact' if args.world else '#interiorPrompt')
        else:w.key('e')
    w.wait("name=>site().doors.find(d=>d.name===name).t>.996",arg=name,timeout=2900)


def floor(w,h,inside=True):
    w.wait("([v,k])=>Math.abs(at().z-v)<.025 && !!s.interiors.inside===k",arg=[h,inside],timeout=1080)


def enter(w,args):
    w.walk((-5.94,-1.784))
    w.face(-5.94,-.315,.048)
    w.shot('door')
    door(w,args,'美食广场')
    w.walk((-5.94,1.513))
    floor(w,.381)
    w.face(-5.12,14.619,-.02)
    w.shot('lobby')


def ride(w):
    w.face(1.984,1.115,.352)
    w.shot('belt')
    w.walk((6.431,1.115,.39))
    w.wait("at().z>2.14",timeout=7400)
    w.shot('incline')
    w.wait("at().x< -1.729",timeout=10200)
    floor(w,4.585)
    w.shot('arrival')
    w.walk((-2.643,1.116))
    w.face(-4.778,-11.124,-.111)
    w.shot('window')


def descend(w):
    w.walk((15.906,9.91))
    w.face(15.906,4.119,-.391)
    w.shot('top')
    w.walk((15.906,4.287,-.39))
    floor(w,2.483)
    w.face(13.59,4.281,.042)
    w.shot('turn')
    w.walk((13.59,4.281),(13.59,10.194,-.381))
    floor(w,.381)
    w.face(-5.13,11.07,.072)
    w.shot('cross')


def leave(w,args):
    w.face(-5.94,-.315)
    w.shot('return')
    door(w,args,'美食广场')
    w.walk((-5.94,-1.822),(-5.94,-9.809))
    w.face(-5.94,-.312,.168)
    w.shot('street')
    assert w.ev("!s.interiors.inside&&!s.interiors.seated&&at().z<.15")
    assert w.ev('!renderer.stats.failed.length && !scene.getContext("webgl2").getError()')


def route(w,args,i):
    enter(w,args)
    w.walk((-5.94,4.879),(7.481,4.868),(7.478,3.991))
    w.face(7.477,2.639)
    w.shot('secondDoor')
    door(w,args,'扶梯旁门')
    w.walk((7.477,2.269),(7.947,1.872),(7.947,1.115))
    floor(w,.381,False)
    ride(w)
    w.walk((-2.64,4.868),(-2.64,10.37))
    w.face(2.877,15.053,.082)
    w.shot('landing')
    if args.reload:
        w.report('beforeReload')
        resume(w)
        w.begin()
        floor(w,4.585)
        w.shot('reload')
    w.walk((15.906,10.374))
    descend(w)
    w.walk((-5.941,10.194),(-5.94,1.368))
    leave(w,args)


if __name__=='__main__':run_visit(route,'dining4','visit-dining4',start,extend)
