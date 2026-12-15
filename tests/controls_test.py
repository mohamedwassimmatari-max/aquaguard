# Headless control test for the AquaGuard Dive Station (Playwright for Python).
# Usage: python -m http.server 8765   (in the project root), then: python tests/controls_test.py http://localhost:8765/dive.html
# The page exposes a read-only snapshot, window.AquaGuardSim.state(), which the test reads.
# Software WebGL is slow, so the test waits on measured motion rather than on fixed delays.
import asyncio,math,sys,json
from playwright.async_api import async_playwright
URL=sys.argv[1]
results=[];errors=[]
def rec(name,ok,detail=''):
    results.append((name,ok,detail)); print(('PASS ' if ok else 'FAIL ')+name+('  — '+detail if detail else ''),flush=True)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        ctx=await b.new_context(viewport={'width':1000,'height':640})
        pg=await ctx.new_page()
        pg.on('console',lambda m:errors.append(m.text) if m.type=='error' and 'ERR_FAILED' not in m.text else None)
        pg.on('pageerror',lambda e:errors.append('PAGEERROR '+str(e)))
        await pg.route('**/fonts.g*/**',lambda r:r.abort())
        await pg.goto(URL); await pg.wait_for_function('window.AquaGuardSim',timeout=30000); await pg.wait_for_timeout(1500)
        box=await pg.evaluate('(()=>{const r=document.getElementById("viewportWrap").getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()')
        cx,cy=box[0]+box[2]/2,box[1]+box[3]/2
        S=lambda: pg.evaluate('window.AquaGuardSim.state()')
        async def wait(js,t=40000):
            try: await pg.wait_for_function(js,timeout=t,polling=100); return True
            except Exception: return False
        async def travelled(p0,m,t=90000):
            try: await pg.wait_for_function('([p,m])=>{const q=AquaGuardSim.state().pos;return Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])>m}',arg=[p0,m],timeout=t,polling=100); return True
            except Exception: return False
        async def reset():
            await pg.keyboard.press('Space'); await pg.click('#resetBtn'); await pg.mouse.move(cx,cy); await pg.mouse.move(cx+1,cy); await pg.mouse.move(cx,cy)
            await pg.wait_for_timeout(300)
        async def centre(): await pg.mouse.move(cx,cy)
        # ---- Test 6/7 first (throttle) ----
        s=await S(); rec('Initial throttle is 40%',s['throttle']==40,str(s['throttle']))
        await pg.mouse.move(cx,cy); await pg.mouse.click(cx,cy,button='left'); s=await S()
        rec('Test 6: left-click +5 (40→45)',s['throttle']==45,str(s['throttle']))
        rec('  throttle shown in slider/HUD/gauge/telemetry',await pg.evaluate('''[document.getElementById("throttle").value,document.getElementById("hudThrottle").textContent,document.getElementById("thrPct").textContent,document.getElementById("throttleValue").textContent,document.getElementById("throttleLabel").textContent].join("|")''')=='45|45%|45|45|45%')
        await pg.mouse.click(cx,cy,button='right'); await pg.mouse.click(cx,cy,button='right'); s=await S()
        rec('Test 7: right-click −5 (45→35)',s['throttle']==35,str(s['throttle']))
        prevented=await pg.evaluate('''new Promise(r=>{const v=document.getElementById("viewportWrap");const ev=new MouseEvent("contextmenu",{bubbles:true,cancelable:true,button:2});v.dispatchEvent(ev);r(ev.defaultPrevented)})''')
        rec('Right-click context menu suppressed in simulator',prevented)
        for _ in range(12): await pg.mouse.click(cx,cy,button='right')
        s=await S(); rec('Throttle never below 0%',s['throttle']==0,str(s['throttle']))
        for _ in range(24): await pg.mouse.click(cx,cy,button='left')
        s=await S(); rec('Throttle never above 100%',s['throttle']==100,str(s['throttle']))
        s=await S(); rec('Clicking does not move/rotate ROV',max(abs(v) for v in s['pos'])<1e-6 and s['heading']==0 and abs(s['pitch'])<1e-6 and not s['armed'],json.dumps({k:s[k] for k in ('pos','heading','pitch','armed')}))
        for _ in range(12): await pg.mouse.click(cx,cy,button='right')   # -> 40
        for _ in range(8): await pg.mouse.click(cx,cy,button='left')
        await pg.evaluate('document.getElementById("throttle").value=60;document.getElementById("throttle").dispatchEvent(new Event("input",{bubbles:true}))')
        s=await S(); rec('Slider drives the same throttle state',s['throttle']==60,str(s['throttle']))
        for _ in range(4): await pg.mouse.click(cx,cy,button='right')
        # ---- Test 1 / 2: yaw ----
        await reset(); await pg.mouse.move(cx+210,cy)
        ok=await wait('Math.abs(AquaGuardSim.state().heading-0)>25 && AquaGuardSim.state().heading<180')
        s=await S(); rec('Test 1: mouse right → turns RIGHT (heading increases)',ok and 0<s['heading']<180 and s['fwd'][0]<0,f"heading={s['heading']:.1f} fwd={[round(v,2) for v in s['fwd']]} armed={s['armed']}")
        rec('  pitch stays ~0 during pure yaw',abs(s['pitch'])<2,f"pitch={s['pitch']:.2f}")
        await centre(); await pg.wait_for_timeout(600)
        await reset(); await pg.mouse.move(cx-210,cy)
        ok=await wait('AquaGuardSim.state().heading>180')
        s=await S(); rec('Test 2: mouse left → turns LEFT (heading decreases)',ok and s['heading']>180 and s['fwd'][0]>0,f"heading={s['heading']:.1f} fwd={[round(v,2) for v in s['fwd']]}")
        await centre()
        # ---- Test 3: mouse up + Z ----
        await reset(); await pg.mouse.move(cx,cy-180)
        ok=await wait('AquaGuardSim.state().pitch<-25'); await centre(); await pg.wait_for_timeout(700)
        s0=await S(); rec('Test 3a: mouse up → nose DOWN',ok and s0['pitch']<-20,f"pitch={s0['pitch']:.1f}")
        await pg.keyboard.down('z'); ok=await travelled(s0['pos'],2.5); s1=await S(); await pg.keyboard.up('z')
        d=[s1['pos'][i]-s0['pos'][i] for i in range(3)]; n=math.sqrt(sum(x*x for x in d)); 
        dot=sum(d[i]*s1['fwd'][i] for i in range(3))/n if n>0 else 0
        rec('Test 3b: Z with nose down → moves forward AND diagonally downward',ok and d[1]<-0.8 and math.hypot(d[0],d[2])>1.2 and dot>0.95,f"Δ={[round(x,2) for x in d]} cos(angle to nose)={dot:.3f} pitch={s1['pitch']:.1f}")
        # ---- Test 4: mouse down + Z ----
        await pg.wait_for_timeout(1200); await reset(); await pg.mouse.move(cx,cy+180)
        ok=await wait('AquaGuardSim.state().pitch>25'); await centre(); await pg.wait_for_timeout(700)
        s0=await S(); rec('Test 4a: mouse down → nose UP',ok and s0['pitch']>20,f"pitch={s0['pitch']:.1f}")
        await pg.keyboard.down('z'); ok=await travelled(s0['pos'],2.5); s1=await S(); await pg.keyboard.up('z')
        d=[s1['pos'][i]-s0['pos'][i] for i in range(3)]; n=math.sqrt(sum(x*x for x in d)); dot=sum(d[i]*s1['fwd'][i] for i in range(3))/n if n>0 else 0
        rec('Test 4b: Z with nose up → moves forward AND diagonally upward',ok and d[1]>0.8 and math.hypot(d[0],d[2])>1.2 and dot>0.95,f"Δ={[round(x,2) for x in d]} cos={dot:.3f}")
        # reverse follows the nose too
        await pg.keyboard.down('s'); await wait('AquaGuardSim.state().speed>1.2 && AquaGuardSim.state().vel[1]<0'); s2=await S(); await pg.keyboard.up('s')
        rec('S reverses along the nose (pitched up → goes down/back)',s2['vel'][1]<0,f"vel={[round(v,2) for v in s2['vel']]}")
        await pg.wait_for_timeout(800)
        # ---- Test 5: wheel roll ----
        await reset(); s0=await S(); await pg.mouse.move(cx,cy)
        await pg.mouse.wheel(0,300); ok=await wait('AquaGuardSim.state().roll>8'); await pg.wait_for_timeout(900); s1=await S()
        rec('Test 5a: wheel down → rolls RIGHT',ok and s1['roll']>8,f"roll={s1['roll']:.1f}")
        fd=max(abs(s1['fwd'][i]-s0['fwd'][i]) for i in range(3)); rec('Test 5b: roll is about the forward axis (nose direction unchanged)',fd<1e-3 and abs(s1['pitch'])<0.2,f"Δfwd={fd:.5f} pitch={s1['pitch']:.3f}")
        await pg.wait_for_timeout(1500); r0=(await S())['roll']; await pg.mouse.wheel(0,-300); await pg.mouse.wheel(0,-300); ok=await pg.wait_for_function(f'AquaGuardSim.state().roll<{r0-8}',timeout=40000,polling=100)
        s2=await S(); rec('Test 5c: wheel up → rolls LEFT',s2['roll']<r0-8,f"roll {r0:.1f} → {s2['roll']:.1f}")
        await pg.wait_for_timeout(500)
        scroll=await pg.evaluate('window.scrollY'); rec('Wheel over the view does not scroll the page',scroll==0)
        # Q / D roll
        await reset(); await pg.keyboard.down('d'); ok=await wait('AquaGuardSim.state().roll>20'); await pg.keyboard.up('d'); s=await S(); rec('D → roll right',ok,f"roll={s['roll']:.1f}")
        await pg.keyboard.down('q'); ok=await wait('AquaGuardSim.state().roll<-20'); await pg.keyboard.up('q'); s=await S(); rec('Q → roll left',ok,f"roll={s['roll']:.1f}")
        # full-range roll (past 90°) must stay stable
        await pg.keyboard.down('q'); ok=await wait('Math.abs(AquaGuardSim.state().roll)>120 || AquaGuardSim.state().roll>0',60000); await pg.keyboard.up('q'); s=await S()
        rec('Roll continues past 90° with no gimbal flip/NaN',all(math.isfinite(v) for v in s['pos']+s['fwd']) and abs(s['pitch'])<1,f"roll={s['roll']:.1f} pitch={s['pitch']:.2f}")
        # ---- Test 8: arrows ----
        await reset(); 
        async def arrow(key,cond):
            s0=await S(); await pg.keyboard.down(key); ok=await travelled(s0['pos'],0.9); s1=await S(); await pg.keyboard.up(key); await pg.keyboard.press('Space'); await pg.wait_for_function('AquaGuardSim.state().speed<0.2',timeout=60000,polling=100); return ok,s0,s1
        ok,s0,s1=await arrow('ArrowLeft','AquaGuardSim.state().vel[0]>1.0')
        rec('Test 8a: ← moves along world +X, heading unchanged',ok and s1['pos'][0]>s0['pos'][0]+0.5 and abs(s1['pos'][2]-s0['pos'][2])<.05 and abs(s1['heading']-s0['heading'])<.01,f"Δpos={[round(s1['pos'][i]-s0['pos'][i],2) for i in range(3)]} heading={s1['heading']:.2f}")
        ok,s0,s1=await arrow('ArrowRight','AquaGuardSim.state().vel[0]<-1.0')
        rec('Test 8b: → moves along world −X',ok and s1['pos'][0]<s0['pos'][0]-0.5 and abs(s1['heading']-s0['heading'])<.01)
        ok,s0,s1=await arrow('ArrowUp','AquaGuardSim.state().vel[1]>1.0')
        rec('Test 8c: ↑ moves world +Y (up), pitch/heading unchanged',ok and s1['pos'][1]>s0['pos'][1]+0.5 and abs(s1['pitch']-s0['pitch'])<.01 and abs(s1['heading']-s0['heading'])<.01,f"Δy={s1['pos'][1]-s0['pos'][1]:.2f}")
        ok,s0,s1=await arrow('ArrowDown','AquaGuardSim.state().vel[1]<-1.0')
        rec('Test 8d: ↓ moves world −Y (down)',ok and s1['pos'][1]<s0['pos'][1]-0.5)
        # arrows stay in WORLD axes even when the ROV is rotated (yaw ~90°, pitched)
        await reset(); await pg.mouse.move(cx+250,cy-120); await wait('AquaGuardSim.state().heading>60 && AquaGuardSim.state().pitch<-10'); await centre(); await pg.wait_for_timeout(700)
        ok,s0,s1=await arrow('ArrowLeft','AquaGuardSim.state().vel[0]>1.0')
        dd=[s1['pos'][i]-s0['pos'][i] for i in range(3)]
        rec('Test 8e: arrows remain world-fixed while ROV is yawed + pitched (not body-relative)',ok and dd[0]>0.5 and abs(dd[1])<.05 and abs(dd[2])<.05,f"heading={s0['heading']:.0f} pitch={s0['pitch']:.0f} Δpos={[round(x,2) for x in dd]}")
        # arrows + Z simultaneously (independent translation + thrust)
        await reset(); await pg.mouse.move(cx,cy-150); await wait('AquaGuardSim.state().pitch<-20'); await centre(); await pg.wait_for_timeout(600)
        s0=await S(); await pg.keyboard.down('z'); await pg.keyboard.down('ArrowLeft'); await travelled(s0['pos'],2.5); s1=await S(); await pg.keyboard.up('z'); await pg.keyboard.up('ArrowLeft')
        dd=[s1['pos'][i]-s0['pos'][i] for i in range(3)]; rec('Z + ← combine (nose thrust + world X)',dd[0]>0.3 and dd[1]<-0.2 and dd[2]>0.1,f"Δ={[round(x,2) for x in dd]}")
        # ---- Test 9: yaw + pitch + Z at once ----
        await reset(); s0=await S(); await pg.keyboard.down('z'); await pg.mouse.move(cx+160,cy-120)
        ok=await wait('AquaGuardSim.state().heading>25 && AquaGuardSim.state().pitch<-15',60000); await travelled(s0['pos'],3.0); s1=await S(); await pg.keyboard.up('z'); await centre()
        dd=[s1['pos'][i]-s0['pos'][i] for i in range(3)]
        rec('Test 9: mouse yaw+pitch + Z together → combined 3D path',ok and dd[0]<-.15 and dd[1]<-.15 and dd[2]>.3,f"heading={s1['heading']:.0f} pitch={s1['pitch']:.0f} Δ={[round(x,2) for x in dd]}")
        # ---- Test 10: Space ----
        await pg.wait_for_timeout(300); await pg.keyboard.down('z'); await pg.keyboard.down('ArrowLeft'); await pg.mouse.move(cx+200,cy-100); await wait('AquaGuardSim.state().speed>1.5')
        await pg.keyboard.press('Space'); s=await S()
        rec('Test 10a: Space clears all commands immediately',all(abs(v)<1e-9 for v in s['cmd'].values()) and s['held']==[] and s['wheelRoll']==0,json.dumps(s['cmd'])+' held='+str(s['held']))
        await pg.keyboard.up('z'); await pg.keyboard.up('ArrowLeft'); ok=await wait('AquaGuardSim.state().speed<0.15',30000); s=await S()
        rec('Test 10b: motion brakes to ~0 even with the pointer still off-centre',ok and abs(s['cmd']['yaw'])<1e-9 and s['mouseAnchored'],f"speed={s['speed']:.3f} anchored={s['mouseAnchored']}")
        await pg.mouse.move(cx+260,cy-100); await pg.wait_for_timeout(300); s=await S(); rec('  mouse input resumes after the pointer moves again',(not s['mouseAnchored']) and s['cmd']['yaw']>0)
        # keys are not stuck when focus is lost / pointer leaves
        await pg.mouse.move(box[0]+box[2]+120,cy); await pg.wait_for_timeout(300); s=await S(); rec('Pointer leaving the view neutralises mouse steering',s['cmd']['yaw']==0 and s['cmd']['pitch']==0)
        await pg.keyboard.down('z'); await pg.evaluate('window.dispatchEvent(new Event("blur"))'); s=await S(); await pg.keyboard.up('z'); rec('Window blur releases held keys',s['held']==[] )
        # default prevented for arrows/space
        dp=await pg.evaluate('''["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].map(k=>{const e=new KeyboardEvent("keydown",{key:k,code:k===" "?"Space":k,bubbles:true,cancelable:true});window.dispatchEvent(e);return e.defaultPrevented}).every(Boolean)''')
        rec('Arrow keys / Space do not scroll the page (preventDefault)',dp)
        await pg.keyboard.press('Space')
        # focus on slider must not eat arrow keys
        thr_before=(await S())['throttle']; await pg.focus('#throttle'); await pg.keyboard.down('ArrowUp'); ok=await wait('AquaGuardSim.state().held.includes("worldUp")'); await pg.keyboard.up('ArrowUp'); s=await S(); rec('Arrow keys still fly the ROV when the throttle slider has focus (slider value unchanged)',ok and s['throttle']==thr_before,str(s['throttle']))
        # ---- limits / safety ----
        await reset(); await pg.evaluate('document.getElementById("throttle").value=100;document.getElementById("throttle").dispatchEvent(new Event("input",{bubbles:true}))')
        await pg.keyboard.down('ArrowDown'); ok=await wait('AquaGuardSim.state().contact',70000); s=await S(); await pg.keyboard.up('ArrowDown')
        rec('Seabed stops the ROV (no clipping through the floor)',ok and s['pos'][1]>-9.0,f"y={s['pos'][1]:.2f}")
        await pg.keyboard.press('Space')
        await reset(); await pg.mouse.move(cx,cy-230)
        await wait('AquaGuardSim.state().pitch<-60',60000); await pg.wait_for_timeout(2500); s=await S(); await centre()
        rec('Pitch is limited (never past ~80°, no flip)',s['pitch']>=-80.5,f"pitch={s['pitch']:.1f}")
        # E-stop latches
        await pg.click('#estopBtn'); await pg.mouse.move(cx+200,cy); await pg.mouse.move(cx+210,cy); await pg.wait_for_timeout(300); s=await S(); rec('E-STOP latches (mouse/keys cannot silently re-arm)',not s['armed'] and s['estop'])
        await pg.click('#armBtn'); s=await S(); rec('ARM button clears E-STOP',s['armed'] and not s['estop'])
        # waypoint guidance still works
        await pg.keyboard.press('Space'); await reset(); await pg.click('[data-waypoint="entrance"]'); ok=await wait('AquaGuardSim.state().pos[2]>4',60000); s=await S(); rec('Waypoint guidance flies the ROV toward target',ok and s['guided'],f"z={s['pos'][2]:.1f}")
        await pg.keyboard.press('z'); await pg.wait_for_timeout(200); s=await S(); rec('Manual input cancels guidance',not s['guided'])
        # sensors preserved
        await pg.keyboard.press('Space')
        for k in ['temp','ph','do','turb']:
            await pg.click(f'[data-sensor="{k}"]'); txt=await pg.evaluate('[...document.querySelectorAll(".sensor-guide-item p")].map(e=>e.textContent.length).every(n=>n>40)')
            rec(f'Sensor guide opens: {k}',txt)
            await pg.keyboard.press('Escape')
        await pg.screenshot(path='/tmp/claude-0/-home-claude/6ec21b51-1523-51dc-9495-5802b55180bc/scratchpad/t/after.png')
        rec('No console errors / page errors',len(errors)==0,'; '.join(errors)[:300])
        await b.close()
    bad=[r for r in results if not r[1]]; print(f'\n{len(results)-len(bad)}/{len(results)} checks passed')
    sys.exit(1 if bad else 0)
asyncio.run(main())
