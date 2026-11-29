import json, html
NET='https://serene-paprenjak-ddd869.netlify.app'
GIT='https://github.com/burakkizilkayaa/Aurora_Repo'
FIG='https://www.figma.com/design/eJn8O7LpC2XUzidhYKdh12/Aura_Task'
m1=json.load(open('img/flow1/meta.json')); m2=json.load(open('img/flow2/meta.json'))
CSS='''
@font-face{font-family:Inter;src:url(fonts/inter-latin-wght-normal-Dx4kXJAl.woff2) format("woff2");font-weight:100 900}
@font-face{font-family:Lato;src:url(fonts/lato-latin-400-normal-BEhtfm5r.woff2) format("woff2");font-weight:400}
@font-face{font-family:Lato;src:url(fonts/lato-latin-700-normal-BUGMgin4.woff2) format("woff2");font-weight:700}
@page{size:1920px 1080px;margin:0}
*{box-sizing:border-box}html,body{margin:0;background:#fff}
body{font-family:Lato,sans-serif;color:#1d1d1d;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{width:1920px;height:1080px;position:relative;overflow:hidden;page-break-after:always;background:#f7f7f7;padding:78px 96px 70px}
.page.y{background:#ffcc00}
h1,h2,h3,h4,.i{font-family:Inter,sans-serif;font-weight:600;margin:0}
.tag{display:inline-block;background:#ffcc00;border-radius:50px;padding:8px 18px;font:600 20px Inter;margin-bottom:22px}
.page.y .tag{background:#1d1d1d;color:#fff}
h2{font-size:56px;line-height:1.1;letter-spacing:-.5px;max-width:1500px}
.lead{font-size:27px;line-height:1.45;color:#3c3c3c;max-width:1380px;margin:18px 0 0}
.grid{display:grid;gap:26px}.g2{grid-template-columns:1fr 1fr}.g3{grid-template-columns:repeat(3,1fr)}.g4{grid-template-columns:repeat(4,1fr)}
.card{background:#fff;border:1px solid #e7e7e5;border-radius:22px;padding:30px 32px}
.card h3{font-size:27px;margin-bottom:10px}.card p,.card li{font-size:20px;line-height:1.45;margin:6px 0}
.card .k{font:600 15px Inter;letter-spacing:.6px;text-transform:uppercase;color:#6d6d6c;margin:14px 0 2px}
.tint{background:#fff2bf;border-color:#fff2bf}
.foot{position:absolute;left:96px;right:96px;bottom:28px;display:flex;justify-content:space-between;font:15px Lato;color:#8a8a89}
.page.y .foot{color:#1d1d1d}
.imgp{padding:0}.imgp img{width:1920px;height:1080px;display:block}
.imgp .foot{left:40px;right:40px;bottom:14px;color:#9a9a99;font-size:13px}
ul{margin:8px 0 0;padding-left:24px}
.link{font:600 44px Inter;background:#1d1d1d;color:#ffcc00;border-radius:20px;padding:26px 34px;display:inline-block;letter-spacing:-.3px}
.num{width:46px;height:46px;border-radius:50%;background:#ffcc00;border:3px solid #1d1d1d;font:600 22px Inter;display:flex;align-items:center;justify-content:center;flex:none}
table{border-collapse:collapse;width:100%;background:#fff;border-radius:18px;overflow:hidden}
td,th{border:1px solid #e7e7e5;padding:15px 20px;text-align:left;font-size:19px;line-height:1.4;vertical-align:top}
th{background:#f1f1ef;font:600 16px Inter;letter-spacing:.5px;text-transform:uppercase;color:#6d6d6c}
.phone{border:10px solid #1d1d1d;border-radius:44px;overflow:hidden;background:#fff;box-shadow:0 20px 50px rgba(0,0,0,.18)}
.phone img{display:block;width:100%}
.shot{border-radius:14px;overflow:hidden;border:1px solid #cecece;box-shadow:0 10px 30px rgba(0,0,0,.12);position:relative;background:#fff}
.shot img{display:block}
.ring{position:absolute;border:4px solid #ffcc00;background:rgba(255,204,0,.25);border-radius:9px}
.rb{position:absolute;width:30px;height:30px;border-radius:50%;background:#ffcc00;border:2px solid #1d1d1d;font:600 15px Inter;display:flex;align-items:center;justify-content:center}
.cap{font:600 21px Inter;margin-top:12px;line-height:1.25}
.arr{display:flex;flex-direction:column;align-items:center;justify-content:center;font:600 17px Inter;text-align:center;gap:8px;color:#1d1d1d}
.arr b{font-size:46px;line-height:1}
a{color:inherit;text-decoration:underline;text-decoration-color:#ffcc00;text-decoration-thickness:3px;text-underline-offset:4px}
.lk{display:flex;gap:14px;align-items:baseline;font-size:21px;margin-top:12px}.lk b{font:600 16px Inter;letter-spacing:.6px;text-transform:uppercase;color:#6d6d6c;width:130px;flex:none}
'''
pages=[]  # (kind, html, title)
def P(cls,body,title='',foot=True): pages.append((cls,body,title,foot))
def esc(s): return html.escape(s)
# ---------------- narrative ----------------
P('y',f'''<div style="display:flex;gap:14px"><span class="tag">Part 1 · Service configuration</span><span class="tag">Part 2 · Usage-profile editor</span></div>
<div style="position:absolute;left:96px;top:300px;right:96px"><h1 style="font-size:132px;line-height:1.02;letter-spacing:-3px">Workspace planning tool</h1>
<p style="font-size:38px;line-height:1.35;margin:34px 0 0;max-width:1300px">Interaction design for revising services over time and editing a repeated time series, from brief to working prototype.</p></div>
<div style="position:absolute;left:96px;bottom:90px;right:96px;display:flex;justify-content:space-between;align-items:flex-end;font-size:24px"><div>Design process · decisions · Figma deliverables · live prototype</div><div class="i" style="font-size:26px">November 2026</div></div>''','Cover',False)
P('','''<span class="tag">Contents</span><h2>What is in this document</h2>@@TOC@@''','Contents')
P('','''<span class="tag">At a glance</span><h2>One product context, two bounded interactions</h2>
<p class="lead">A workspace manager plans which services are available and edits an expected-usage profile. The brief asks for two desktop interactions that cut repeated decisions without hiding scope or consequences.</p>
<div class="grid g3" style="margin-top:38px">
<div class="card"><h3>Part 1 · Services</h3><p>Turn Desk bookings and Event space on or off, and set capacity and price, for any months of 2027. Defaults stay until replaced; a customisation can be removed without disturbing anything else.</p><div class="k">Core idea</div><p>One grid: a row per setting, a column per month.</p></div>
<div class="card"><h3>Part 2 · Usage profile</h3><p>Edit an hourly profile (5–18 April 2027, 336 values) built from three daily patterns, with range edits and single-slot exceptions on top.</p><div class="k">Core idea</div><p>Three layers with a clear order, one table, scope stated in words.</p></div>
<div class="card tint"><h3>What was produced</h3><ul><li>A working prototype (desktop and phone)</li><li>A Figma file: slides, flows, design system</li><li>Written notes: decisions, reuse, validation</li><li>This document</li></ul></div></div>
<div class="grid g4" style="margin-top:26px">
<div class="card"><div class="i" style="font-size:54px">336</div><p>hourly values behind three patterns</p></div>
<div class="card"><div class="i" style="font-size:54px">2 × 12</div><p>services by months in the grid</p></div>
<div class="card"><div class="i" style="font-size:54px">50</div><p>automated tests on the rules</p></div>
<div class="card"><div class="i" style="font-size:54px">390 px</div><p>up to desktop: one app, no separate mobile build</p></div></div>''','At a glance')
P('','''<span class="tag">Live prototype</span><h2>Open it on a laptop or a phone</h2>
<div style="display:grid;grid-template-columns:1fr 380px;gap:50px;margin-top:26px">
<div><a href="@@NET@@" style="text-decoration:none"><div class="link">@@NET@@</div></a>
<div style="margin-top:18px"><div class="lk"><b>Prototype</b><a href="@@NET@@">@@NET@@</a></div><div class="lk"><b>Figma</b><a href="@@FIG@@">@@FIG@@</a></div><div class="lk"><b>Git (private)</b><a href="@@GIT@@">@@GIT@@</a></div></div>
<div class="grid g2" style="margin-top:34px">
<div class="card"><h3>Sign in</h3><p>User name <b>Burak</b>, password <b>123</b>. This is a demo gate, not security.</p><div class="k">Data</div><p>Changes are stored in the browser, so each device starts from the brief's setup.</p></div>
<div class="card"><h3>Try on a phone</h3><p>Open the link, tap <b>Tap selects → Range</b>, then tap Jun and Aug in the Capacity row. In Part 2 use the same switch to select hours.</p></div></div>
<div class="card tint" style="margin-top:26px"><h3>Three things worth trying</h3><ul>
<li><b>Task 2, Part 1:</b> set Desk capacity to 60% for Jun–Aug, then press <i>Reset to default (3 custom)</i> and read the notice.</li>
<li><b>Task 1, Part 2:</b> select Tue 13 Apr 09:00–15:00 and type <i>20, 30, 40, 50, 60, 70, 80</i>.</li>
<li><b>Task 2, Part 2:</b> select Mon 12 Apr 12:00, type 65, confirm the replacement, then Undo.</li></ul></div></div>
<div style="display:flex;justify-content:center"><div class="phone" style="width:300px;height:650px"><img src="img/ph_p1_start.png"></div></div></div>''','Live prototype')
P('','''<span class="tag">Design process</span><h2>From the brief to a checked prototype</h2>
<p class="lead">A short loop repeated many times: look at the real screen, critique it against the brief, change one thing, check it again. AI (Claude Code) did the building and iteration; the decisions and the checks were verified against the brief.</p>
<div class="grid" style="grid-template-columns:repeat(3,1fr);margin-top:34px">
<div class="card"><div style="display:flex;gap:14px;align-items:center"><div class="num">1</div><h3 style="margin:0">Read and frame</h3></div><p>Find what each part is really about: Part 1 is about <i>what applies, when, and why</i>; Part 2 is about <i>scope and precedence</i>.</p></div>
<div class="card"><div style="display:flex;gap:14px;align-items:center"><div class="num">2</div><h3 style="margin:0">Explore two models</h3></div><p>Part 1: month grid versus a rules list. Part 2: typed table versus dragging bars. Keep one idea from each rejected model.</p></div>
<div class="card"><div style="display:flex;gap:14px;align-items:center"><div class="num">3</div><h3 style="margin:0">Rules first, UI second</h3></div><p>The model (defaults, customisations, precedence, validation) was written and tested before the screens, so the interface cannot drift from the brief.</p></div>
<div class="card"><div style="display:flex;gap:14px;align-items:center"><div class="num">4</div><h3 style="margin:0">Iterate on real screens</h3></div><p>Screenshots after every change: density, hierarchy, colour roles, what is noisy, what is unclear. Dozens of small rounds.</p></div>
<div class="card"><div style="display:flex;gap:14px;align-items:center"><div class="num">5</div><h3 style="margin:0">Check</h3></div><p>Automated tests for the brief's rules and worked examples; contrast measured; flows run end to end in a browser at desktop and phone widths.</p></div>
<div class="card tint"><div style="display:flex;gap:14px;align-items:center"><div class="num">6</div><h3 style="margin:0">Package</h3></div><p>Figma deck and flows, written notes, a shareable link and this PDF. Evidence is shown, not claimed.</p></div></div>''','Design process')
P('','''<span class="tag">How the design evolved</span><h2>Changes that mattered, and why</h2>
<table style="margin-top:30px"><tr><th style="width:34%">Change</th><th>Why</th><th style="width:26%">Effect</th></tr>
<tr><td><b>Part 1:</b> card of inputs → one bordered table</td><td>A table reads as "what × when" at once and matches Part 2, so both parts share one visual language.</td><td>Same grid logic everywhere</td></tr>
<tr><td><b>Part 1:</b> custom values no longer yellow</td><td>Colour on every cell was noisy. The written Check says what is default and what is custom instead.</td><td>Calmer grid, meaning in words</td></tr>
<tr><td><b>Part 1:</b> accordion with summary bars</td><td>One card open at a time keeps Event space and Visitor access on the same screen; collapsed cards still show a year at a glance.</td><td>Setup fits one screen</td></tr>
<tr><td><b>Part 2:</b> heat map → table with pattern cards</td><td>Patterns and their assigned days must be understood first; every cell stays a readable number.</td><td>Patterns lead, values follow</td></tr>
<tr><td><b>Part 2:</b> per-cell rings → one outline around the selected rows</td><td>Selecting a pattern is a scope on whole days, so the outline wraps the rows as a block instead of marking hundreds of cells.</td><td>Scope is visible at a glance</td></tr>
<tr><td><b>Part 2:</b> day chart with axis, reference lines and per-day colours</td><td>The chart is the place to check a result. Axis values and dashed lines replace printed numbers; a pattern shows its days side by side.</td><td>Results are checkable</td></tr>
<tr><td><b>Part 2:</b> click outside or click the pattern again clears the selection</td><td>People should be able to leave a selection without editing anything, and see that nothing is selected.</td><td>Safe to explore</td></tr>
<tr><td><b>Both:</b> touch modes (One / Several / Range) and sticky labels</td><td>A phone has no Shift key and no drag. Switching modes keeps the same model usable by touch.</td><td>Works on phones</td></tr></table>''','How the design evolved')
P('','''<span class="tag">Design decisions · Part 1</span><h2>Service configuration</h2>
<div class="grid g3" style="margin-top:30px">
<div class="card"><h3>One grid, not a form per setting</h3><p>A row per setting, a column per month. Every value sits at "what × when", so availability, capacity and price can follow different schedules.</p><div class="k">Trade-off</div><p>About 1,090px wide and 36 values per service. Long horizons would suit rules better.</p></div>
<div class="card"><h3>Select months, then say the value</h3><p>Drag, Shift, Ctrl or the row label select months; the panel names the service, setting and months before Apply.</p><div class="k">Why</div><p>The scope is visible before anything changes.</p></div>
<div class="card"><h3>Default plus customisation</h3><p>A value follows its default until replaced. "Reset to default (3 custom)" removes only that setting in those months, with a notice and Undo.</p><div class="k">Why</div><p>People experiment when undoing is local and predictable.</p></div>
<div class="card"><h3>Off keeps its values</h3><p>Off means inactive, not zero. Capacity and price stay (grey) and return when the month is turned on.</p></div>
<div class="card"><h3>"Not set" is not £0</h3><p>A missing price is its own state. Event space is not Ready while on without a price: "Needs price: Apr–Sep".</p></div>
<div class="card tint"><h3>A written Check</h3><p>The grid restated in words, run by run, marked default or custom. It is the rules view I rejected, kept as a read-only summary.</p></div></div>''','Decisions · Part 1')
P('','''<span class="tag">Design decisions · Part 2</span><h2>Usage-profile editor</h2>
<div class="grid g3" style="margin-top:30px">
<div class="card"><h3>Three layers, clear order</h3><p>Holiday overrides weekday or weekend, a range edit overrides the pattern, a single-slot exception overrides everything. Every value says which layer it comes from.</p></div>
<div class="card"><h3>Patterns first, then every value</h3><p>Three pattern cards show their assigned days. The table keeps all 336 values readable; teal bands show how much, yellow with a dot shows an exception.</p></div>
<div class="card"><h3>Scope in words, preview before apply</h3><p>"Only Tue 13 Apr 09:00–15:00 (7 slots)" or "Every Weekday (9 days, 216 slots)". Previews are drawn on the table. Replacing an exception needs a confirmation.</p></div>
<div class="card"><h3>Typed or pasted, not dragged</h3><p>One value, a list, or values pasted from a spreadsheet. Exact and checkable.</p><div class="k">Trade-off</div><p>Reshaping is slower than dragging, and the table is dense.</p></div>
<div class="card"><h3>The chart checks the result</h3><p>Y axis with dashed reference lines. With a pattern selected, each hour shows its days side by side, one colour per day, switchable by checkbox.</p></div>
<div class="card tint"><h3>Recover and leave</h3><p>Each change is its own history entry, and Undo says what it reverts and what stays. Click outside or on the pattern again to unselect.</p></div></div>''','Decisions · Part 2')
P('','''<span class="tag">Responsive and touch</span><h2 style="font-size:50px">One app, two ways to use it: laptop and phone</h2>
<div style="display:flex;align-items:flex-end;gap:46px;margin-top:22px">
<div style="width:900px">
 <div style="background:#1d1d1d;border-radius:18px 18px 4px 4px;padding:14px 14px 10px"><div style="background:#fff;border-radius:6px;overflow:hidden;width:872px;height:545px"><img src="img/flow2/05_range_applied.png" style="width:872px;display:block"></div></div>
 <div style="height:16px;background:linear-gradient(#d9d9d7,#bdbdbb);border-radius:0 0 22px 22px;width:960px;margin-left:-30px"></div>
 <div class="cap" style="margin-top:14px">Laptop <span style="font-weight:400;color:#6d6d6c">· mouse and keyboard: drag, Shift or Ctrl-click, type straight into a cell</span></div>
</div>
<div style="display:flex;gap:26px;align-items:flex-end">
 <div><div class="phone" style="width:236px;height:512px;border-radius:34px;border-width:8px"><img src="img/ph_p1_select.png"></div><div class="cap" style="font-size:18px;width:236px">Phone · Part 1 <span style="font-weight:400;color:#6d6d6c">Range: tap Jun, then Aug</span></div></div>
 <div><div class="phone" style="width:236px;height:512px;border-radius:34px;border-width:8px"><img src="img/ph_p2_select.png"></div><div class="cap" style="font-size:18px;width:236px">Phone · Part 2 <span style="font-weight:400;color:#6d6d6c">Range: tap 09:00, then 15:00</span></div></div>
</div></div>
<div class="grid g4" style="margin-top:26px;gap:18px">
<div class="card" style="padding:16px 20px"><p style="margin:0;font-size:17px"><b>Tap selects</b> One · Several · Range replaces Shift, Ctrl and drag on touch screens.</p></div>
<div class="card" style="padding:16px 20px"><p style="margin:0;font-size:17px"><b>Sticky labels</b> keep row and day names in view while a grid scrolls sideways.</p></div>
<div class="card" style="padding:16px 20px"><p style="margin:0;font-size:17px"><b>16px fields, 24px checkboxes</b> so iOS does not zoom and taps land.</p></div>
<div class="card tint" style="padding:16px 20px"><p style="margin:0;font-size:17px">Checked at 390px with touch emulation; a real phone is the next test.</p></div></div>''','Responsive and touch')
# ---------------- figma slide pages ----------------
def S(n,title): P('imgp',f'<img src="slides/s{n:02d}.png">',title)
def F(n,title): P('imgp',f'<img src="slides/f{n:02d}.png">',title)
def DIV(letter,title,desc): P('y',f'''<div style="position:absolute;left:96px;top:320px"><div class="i" style="font-size:240px;line-height:.9">{letter}</div></div>
<div style="position:absolute;left:520px;top:350px;right:120px"><h1 style="font-size:92px;line-height:1.05;letter-spacing:-2px">{title}</h1><p style="font-size:32px;line-height:1.4;margin-top:26px;max-width:1100px">{desc}</p></div>''',title,False)
DIV('A','The brief and the plan','What was asked, where each checklist item lives in this file, and how the walkthrough runs.')
S(2,'The brief'); S(3,'Submission map'); S(4,'Walkthrough')
DIV('B','Part 1 · Service configuration','Mental model, the resolved Task 1 view, the Task 2 reset, the alternative model, and every flow from the starting setup.')
for n,t in [(5,'Part 1 mental model'),(6,'Part 1 Task 1'),(7,'Part 1 Task 2'),(8,'Part 1 alternative model')]: S(n,t)
F(1,'Part 1 flow map')
def screens(meta,folder,idxs,label,scale,maxh,crop_top=0):
    cells=[]
    for k,i in enumerate(idxs):
        m=meta[i]; w=int(1280*scale); h=int(m['h']*scale); sh=min(h,maxh)
        ring=''
        if i+1<len(meta) and meta[i+1]['via']:
            v=meta[i+1]['via']; x=int(v['x']*scale)-7; y=int(v['y']*scale)-7; rw=max(26,int(v['w']*scale)+14); rh=max(26,int(v['h']*scale)+14)
            if y+rh<=sh: ring=f'<div class="ring" style="left:{x}px;top:{y}px;width:{rw}px;height:{rh}px"></div><div class="rb" style="left:{max(2,x-14)}px;top:{max(2,y-16)}px">{i+1}</div>'
        cells.append(f'<div><div class="shot" style="width:{w}px;height:{sh}px"><img src="img/{folder}/{m["file"]}" style="width:{w}px">{ring}</div><div class="cap">{i+1} · {esc(m["title"])}</div></div>')
    return cells
def pair_page(meta,folder,idxs,scale,maxh,title,tag):
    c=screens(meta,folder,idxs,'',scale,maxh)
    lab=esc(meta[idxs[1]]['label'] or '') if len(idxs)>1 else ''
    body=f'<span class="tag" style="margin-bottom:14px">{tag}</span><div style="display:flex;gap:0;align-items:flex-start;justify-content:center">{c[0]}'
    if len(idxs)>1: body+=f'<div class="arr" style="width:190px;align-self:center"><span style="padding:0 10px">{idxs[0]+1}  {lab}</span><b>→</b></div>{c[1]}'
    body+='</div>'
    P('',body,title)
def quad_page(meta,folder,idxs,scale,title,tag):
    c=screens(meta,folder,idxs,'',scale,420)
    def row(a,b):
        s=f'<div style="display:flex;justify-content:center;align-items:flex-start">{a}'
        if b: s+=f'<div class="arr" style="width:170px;align-self:center"><span>{esc(meta[int(b.split("data-i=")[1].split(">")[0])]["label"] or "")}</span><b>→</b></div>{b}'
        return s+'</div>'
    rows=[]
    for r in range(0,len(idxs),2):
        a=c[r]; b=c[r+1] if r+1<len(idxs) else None
        if b: b=b.replace('<div>','<div data-i=%d>'%idxs[r+1],1)
        rows.append(row(a,b))
    body=f'<span class="tag" style="margin-bottom:12px">{tag}</span>'+'<div style="height:6px"></div>'.join(rows)
    P('',body,title)
def board(n,title,tag,note):
    P('',f'<span class="tag" style="margin-bottom:12px">{tag}</span><div style="text-align:center"><img src="img/board_{n:02d}.png" style="max-width:1728px;max-height:840px;display:inline-block;border-radius:14px"></div><div class="cap" style="text-align:center;font-size:19px;color:#6d6d6c;font-weight:400">{note}</div>',title)
n1=len(m1)
for a in range(0,n1,2):
    idxs=[a,a+1] if a+1<n1 else [a]
    pair_page(m1,'flow1',idxs,.6,520,f'Part 1 screens {idxs[0]+1}–{idxs[-1]+1}',f'Part 1 · screen by screen · {idxs[0]+1}–{idxs[-1]+1} of {n1}')
for k,(t,nt) in enumerate([('Task 1 · Configure Desk bookings from the starting setup','7 screens'),('Event space · turn months on and set the required price','3 screens'),('Task 2 · Revise: remove one customisation, change nothing else','4 screens'),('Edge case · an invalid value','1 screen')]):
    board(k+1,f'Figma board · Part 1 · {t}',f'Figma board · Part 1 · {t}',f'Figma page “07 · Part 1 — Screen-by-screen flow” · {nt} · yellow ring = where the person acts, arrow = what they do')
DIV('C','Part 2 · Usage-profile editor','Three layers, the table editor, the range edit, the single-slot exception, undo and an invalid value, and every flow from the loaded profile.')
for n,t in [(9,'Part 2 mental model'),(10,'Part 2 editor'),(11,'Part 2 Task 1'),(12,'Part 2 Task 2'),(13,'Part 2 alternative model')]: S(n,t)
F(6,'Part 2 flow map')
n2=len(m2)
for a in range(0,n2,2):
    idxs=[a,a+1] if a+1<n2 else [a]
    pair_page(m2,'flow2',idxs,.62,880,f'Part 2 screens {idxs[0]+1}–{idxs[-1]+1}',f'Part 2 · screen by screen · {idxs[0]+1}–{idxs[-1]+1} of {n2}')
for k,(t,nt) in enumerate([('Open Part 2','2 screens'),('Task 1 · Change a range of hours (Tue 13 Apr 09–15)','3 screens'),('Task 2 · Change one slot (Mon 12 Apr 12:00)','5 screens'),('Edge cases · invalid value, paste, reset','3 screens'),('Edit a repeated pattern (Weekday)','4 screens'),('Filters and date range','1 screen')]):
    board(k+5,f'Figma board · Part 2 · {t}',f'Figma board · Part 2 · {t}',f'Figma page “08 · Part 2 — Screen-by-screen flow” · {nt} · yellow ring = where the person acts, arrow = what they do')
DIV('D','Shared notes','Decisions and trade-offs, the reusable pattern, how to validate, and what was checked.')
for n,t in [(14,'Decisions and trade-offs'),(15,'Reusable reasoning'),(16,'Customer value and validation'),(17,'Checks and tools')]: S(n,t)
DIV('E','Design system','Colour, type, shape, the React component library, layouts and icons.')
for n,t in [(18,'Design language'),(19,'Components and accessibility'),(20,'Typography'),(21,'React library components'),(22,'Layouts and containers'),(23,'Icons')]: S(n,t)
# ---------------- closing narrative ----------------
P('','''<span class="tag">Quality</span><h2>How it was checked</h2>
<div class="grid g3" style="margin-top:30px">
<div class="card"><h3>Against the brief</h3><ul><li>Task 1 and Task 2 of Part 1, and the written Check, asserted by tests.</li><li>Both Part 2 edits match the brief's two result rows exactly, in a real browser and in tests.</li><li>The two CSV files are never applied additively.</li></ul></div>
<div class="card"><h3>Accessibility</h3><ul><li>Contrast measured: ink on the light bands 9.7–14.4:1, white on teal 4.6:1.</li><li>Yellow only ever carries black text; a stronger orange replaces the bright one for text and marks.</li><li>Every value is also in its label; colour never carries meaning alone.</li></ul></div>
<div class="card"><h3>Devices</h3><ul><li>No horizontal page scroll at 1400px and 390px.</li><li>Touch flows run with emulation (Range selection in both parts).</li><li>A build check now runs in the type checker, after one missed deploy was caught.</li></ul></div></div>
<div class="card tint" style="margin-top:26px"><h3>Known gaps, stated plainly</h3><p>The selected-tab underline and light field borders are low contrast on their own. Availability is a native checkbox, so its state rests on the tick and the month label. The usage-level filter dims rather than hides. No user research was run: the validation task in the notes is a proposal.</p></div>''','Quality')
P('','''<span class="tag">Next steps</span><h2>What I would do next</h2>
<div class="grid g2" style="margin-top:30px">
<div class="card"><h3>Validate</h3><ul><li>Run the Part 1 task: three deliberate customisations, "what will a desk cost in August, and why?" and "put summer capacity back without changing prices".</li><li>Watch for the card-level reset used by mistake, or a belief that turning a month off deletes its values.</li><li>Test on real phones, not only emulation.</li></ul></div>
<div class="card"><h3>Extend</h3><ul><li>A rules view for long horizons and "every summer", reusing the same model.</li><li>Installable app (manifest, icon) and offline use.</li><li>Real sign-in and per-user data instead of the demo gate.</li></ul></div>
<div class="card"><h3>Harden</h3><ul><li>Screen-reader pass on both grids and the chart.</li><li>Higher-contrast field borders and tab underline.</li><li>Keyboard range selection with Shift and arrows.</li></ul></div>
<div class="card tint"><h3>Out of scope, on purpose</h3><p>Financial calculation, booking journeys, an upload wizard, holiday-calendar setup, multiple time series. The extras that were built (Excel import and export, price summary) are optional and can be ignored.</p></div></div>''','Next steps')
P('','''<span class="tag">Deliverables</span><h2>Where everything is</h2>
<table style="margin-top:30px"><tr><th style="width:26%">Item</th><th>Where</th></tr>
<tr><td><b>Live prototype</b></td><td><a href="@@NET@@">@@NET@@</a> (sign in: Burak / 123). Works on desktop and phone.</td></tr>
<tr><td><b>Figma file</b></td><td><a href="@@FIG@@">@@FIG@@</a><br>Pages: 00 Overview · 01 Part 1 · 02 Part 2 · 03 Decisions, reuse, checks · 04 Design system · 05 and 06 Flows from zero · 07 and 08 Screen by screen</td></tr>
<tr><td><b>Source and notes</b></td><td><a href="@@GIT@@">@@GIT@@</a> (private repository): the React app, the tests, and a README with the notes for the submission.</td></tr>
<tr><td><b>This PDF</b></td><td>Process, decisions, the Figma deck and the screen-by-screen flows in one document.</td></tr>
<tr><td><b>Offline copy</b></td><td>A zip of the built site that can be dropped on any static host.</td></tr></table>''','Deliverables')
P('y','''<div style="position:absolute;left:96px;top:300px;right:96px"><h1 style="font-size:110px;line-height:1.03;letter-spacing:-2px">Thank you.</h1>
<p style="font-size:36px;margin:30px 0 40px">Try it yourself:</p><a href="@@NET@@" style="text-decoration:none"><div class="link" style="background:#1d1d1d">@@NET@@</div></a>
<p style="font-size:26px;margin-top:34px">Sign in with Burak / 123 · works on desktop and phone</p>
<div style="margin-top:30px;font-size:24px;line-height:1.9"><div><b class="i">Figma</b> &nbsp;<a href="@@FIG@@">@@FIG@@</a></div><div><b class="i">Git (private)</b> &nbsp;<a href="@@GIT@@">@@GIT@@</a></div></div></div>''','Closing',False)
# ---------------- assemble ----------------
toc_items=[('Overview, live prototype and process','At a glance',3),]
# compute page numbers
titles=[p[2] for p in pages]
def pg(t):
    return titles.index(t)+1
toc=[('At a glance and live prototype','At a glance'),('Design process and how the design evolved','Design process'),('Design decisions','Decisions · Part 1'),('Responsive and touch','Responsive and touch'),('The brief and the plan','The brief and the plan'),('Part 1 · Service configuration, flows and screens','Part 1 · Service configuration'),('Part 2 · Usage-profile editor, flows and screens','Part 2 · Usage-profile editor'),('Shared notes','Shared notes'),('Design system','Design system'),('Quality, next steps and deliverables','Quality')]
tochtml='<div class="grid g2" style="margin-top:34px;gap:14px 60px">'+''.join(f'<div style="display:flex;align-items:baseline;gap:18px;border-bottom:1px solid #d8d8d6;padding:16px 0"><span class="i" style="font-size:30px;flex:1">{esc(a)}</span><span class="i" style="font-size:30px;color:#6d6d6c">{pg(b)}</span></div>' for a,b in toc)+'</div>'
out=['<!doctype html><meta charset="utf-8"><title>Workspace planning tool — design presentation</title><style>'+CSS+'</style>']
for i,(cls,body,title,foot) in enumerate(pages):
    body=body.replace('@@TOC@@',tochtml).replace('@@NET@@',NET).replace('@@FIG@@',FIG).replace('@@GIT@@',GIT)
    f=f'<div class="foot"><span>Workspace planning tool · design presentation</span><span>{i+1}</span></div>' if foot else ''
    out.append(f'<section class="page {cls}">{body}{f}</section>')
open('deck.html','w').write('\n'.join(out))
print(len(pages),'pages')
