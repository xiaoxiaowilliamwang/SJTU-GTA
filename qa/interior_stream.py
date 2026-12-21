"""Profile complete unload and reload. Positions jump between isolated samples on purpose."""
from interior_views import launch, server, sync_playwright
import json, math, argparse
from pathlib import Path

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('tag')
    parser.add_argument('--directory',default='build/pages')
    parser.add_argument('--repeat',type=int,default=5)
    parser.add_argument('--world',action='store_true')
    parser.add_argument('--interrupt',action='store_true')
    parser.add_argument('--sites',nargs='+')
    args=parser.parse_args()
    url=server(args.directory)
    out=Path('build/interiors')/args.tag
    out.mkdir(parents=True,exist_ok=True)
    with sync_playwright() as pw:
        browser=launch(pw)
        p=browser.new_page(viewport=dict(width=1280,height=720))
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.goto(url+'?quality=low'+('' if args.world else '&play=explore'),wait_until='domcontentloaded')
        p.wait_for_function('window.campus?.ready && campus.loadedMs',timeout=90000)
        if args.world:
            p.click('[data-game="world"]')
            p.click('#newGame')
            p.wait_for_function('campus.state.world?.hud && campus.state.npcs?.length===38')
        cdp=p.context.new_cdp_session(p)
        p.evaluate("""()=>{
          window.s=campus.state;
          window.registry=SJTUInteriors.sites;
          window.read=()=>s.interiors.scene;
          window.spans=[];
          window.switchTo=key=>{
            spans=[];
            window.start=performance.now();
            const site=registry.find(a=>a.id===key);
            Object.assign(s.player,site?site.world(...site.focus):{x:-401,y:-810,z:0});
          };
          for(const site of registry){
            const build=site.build;
            site.build=function(...args){
              const t=performance.now();build.apply(this,args);
              window.buildDuration=performance.now()-t;
            }
          }
          let last;
          const loop=t=>{if(last)spans.push(t-last);last=t;requestAnimationFrame(loop)};
          requestAnimationFrame(loop);
        }""")
        runs=[]
        sites=args.sites or p.evaluate('registry.map(s=>s.id)')
        for i in range(args.repeat):
            for key in [*sites,None]:
                q='low' if not i else 'high'
                p.evaluate('([key,q])=>{s.quality=q;switchTo(key)}',[key,q])
                p.wait_for_function('key=>(read()?.site.id??null)===key&&renderer.stats.interiors.site===key&&spans.length>10',arg=key,timeout=10000)
                if key and not i:
                    low=p.evaluate('renderer.stats.interiors.bytes')
                    assert p.evaluate('renderer.stats.interiors.volume[0]===1')
                    p.evaluate("s.quality='high'")
                    p.wait_for_function('renderer.stats.interiors.volume[0]>1')
                    assert p.evaluate('renderer.stats.interiors.bytes')>low
                if key:
                    p.evaluate("""()=>{
                      for(const a of read().atlases)a.repaint(a.panels.keys().next().value);
                    }""")
                    p.wait_for_function('read().atlases.every(a=>!a.dirty.size)&&renderer.stats.interiors.uploadedPixels<read().atlas.size**2')
                p.wait_for_timeout(190)
                p.wait_for_function("!renderer.stats.requested&&!renderer.stats.active")
                data=p.evaluate("""()=>({
                  ...renderer.stats.interiors,actors:renderer.stats.roomAvatars,
                  outdoor:s.npcs?.length||0,buildMs:read()?buildDuration:0,max:Math.max(...spans),
                  glError:scene.getContext('webgl2').getError(),assets:renderer.stats.failed.length,
                  parts:read()?.parts.length,people:read()?.people.length,seats:read()?.seats.length,
                  actions:read()?.actions.length
                })""")
                assert not errors and not data['glError'] and not data['assets'],(errors,data)
                assert data['atlasCount']=={'east':3,'main':3,'dining1':2,'market':2,'coffee':1,'dining2':3,'dining3':1,'lotus':1,'dining4':1,None:0}[key],data
                cdp.send('HeapProfiler.collectGarbage')
                data['heapMiB']=p.evaluate('performance.memory.usedJSHeapSize/1048576')
                actors=data['actors']
                print(i+1,key,*[round(data[k],2) for k in ('buildMs','max','heapMiB')],
                      'actor MiB',round(actors['gpu']/1048576,2),actors['buildings'],flush=True)
                if args.world:assert data['outdoor']>0,data
                if key:
                    assert actors['buildings']==[key] and actors['gpu']>0 and actors['props']>0,actors
                else:
                    assert all(not n for n in actors.values()),actors
                if not key:assert not data['bytes'] and not data['instances'] and not data['calls']
                for past in runs:
                    if past['site']==key:
                        for prop in ('bytes','parts','people','seats','actions'):
                            assert past.get(prop)==data.get(prop),(prop,past,data)
                runs.append(data)
                (out/'reload.json').write_text(json.dumps(runs,indent=2))
        if args.interrupt:
            # Instrument only the buffers allocated inside assembly. A
            # traveller turning back mid-assembly must release even the
            # completed outfits, before the building is promoted to active.
            p.evaluate("""()=>{
              const proto=SJTUInteriors.Scene.prototype,assemble=proto.assemble;
              const gl=scene.getContext('webgl2'),data=gl.bufferData;
              window.staging=new Set();
              window.holding=false;
              proto.assemble=function(...args){
                if(holding)return false;
                gl.bufferData=function(target,...params){
                  if(target===gl.ARRAY_BUFFER)staging.add(this.getParameter(this.ARRAY_BUFFER_BINDING));
                  return data.call(this,target,...params);
                };
                try{
                  const ready=assemble.apply(this,args);
                  if(this.nextActor>0){
                    holding=true;
                    return false;
                  }
                  return ready;
                }finally{gl.bufferData=data}
              };
            }""")
            cancelled=[]
            for key in sites:
                p.evaluate('key=>{holding=false;staging.clear();switchTo(key)}',key)
                p.wait_for_function('holding&&staging.size>0&&s.interiors.pending&&!read()',timeout=12000)
                info=p.evaluate("""()=>({
                    key:s.interiors.pending.site.id,uploaded:staging.size,
                    live:[...staging].filter(b=>scene.getContext('webgl2').isBuffer(b)).length,
                    actors:renderer.stats.roomAvatars})""")
                assert info['key']==key and info['live'] and info['actors']['bodies'],info
                p.evaluate('switchTo(null)')
                p.wait_for_function('!s.interiors.pending&&!read()&&spans.length>5')
                after=p.evaluate("""()=>{
                   const gl=scene.getContext('webgl2');
                   return {left:[...staging].filter(b=>gl.isBuffer(b)).length,gl:gl.getError(),
                     actors:renderer.stats.roomAvatars,outdoor:s.npcs?.length||0};
                }""")
                assert not errors and after['left']==0 and after['gl']==0 and not any(after['actors'].values()),(errors,after)
                if args.world:assert after['outdoor']>0,after
                cancelled.append({**info,'after':after})
                print('cancelled',key,'created',info['live'],'live',after['left'],flush=True)
            (out/'cancelled.json').write_text(json.dumps(cancelled,indent=2))
        browser.close()
if __name__=='__main__':main()
