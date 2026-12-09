#!/usr/bin/env python3
"""Build ShotList.html: check the shot list, compile shot_list.rs to WASM, embed it, validate."""
from pathlib import Path
import base64, re, subprocess, sys, tempfile
root = Path(__file__).resolve().parent
sys.path.insert(0, str(root.parent / 'CompanionExample'))
from validate import validate_html

output = Path(sys.argv[1] if len(sys.argv) > 1 else root.parent / 'ShotList.html')
source = root / 'shot_list.rs'

# --- Check the list against the on-screen limits before compiling ---
src = source.read_text(encoding='utf-8')
block = src.split('const SHOTS: &[Shot] = &[', 1)[1].split('];', 1)[0]
shots = re.findall(r'shot\(\s*"((?:[^"\\]|\\.)*)"\s*,\s*"((?:[^"\\]|\\.)*)"\s*,\s*"((?:[^"\\]|\\.)*)"\s*,\s*"((?:[^"\\]|\\.)*)"\s*\)', block)
calls = len(re.findall(r'^\s*shot\(', block, re.M))
problems = []
if calls != len(shots):
    problems.append(f'{calls} shot(...) lines but only {len(shots)} could be read: check quotes and commas.')
if not shots:
    problems.append('The list is empty.')
if len(shots) > 64:
    problems.append(f'{len(shots)} shots; the app holds 64.')
for n, (what, length, say, tip) in enumerate(shots, 1):
    for label, value, limit in [('shot', what, 6), ('line to say', say, 12), ('tip', tip, 8)]:
        words = len(value.split())
        if words > limit:
            problems.append(f'Shot {n}: {label} has {words} words (max {limit}): "{value}"')
    if not what.strip(): problems.append(f'Shot {n}: the shot description is empty.')
    if not length.strip(): problems.append(f'Shot {n}: the length is empty.')
    if not tip.strip(): problems.append(f'Shot {n}: the tip is empty.')
    for value in (what, length, say, tip):
        if not all(32 <= ord(c) < 127 for c in value):
            problems.append(f'Shot {n}: use plain characters only (no curly quotes or emoji): "{value}"')
if problems:
    sys.exit('SHOT LIST PROBLEM:\n  ' + '\n  '.join(problems))

with tempfile.TemporaryDirectory(prefix='mira-shotlist-') as folder:
    module = Path(folder) / 'shot_list.wasm'
    subprocess.run(['rustc', str(source), '--edition=2021', '--target=wasm32-unknown-unknown', '--crate-type=cdylib',
                    '-C', 'opt-level=z', '-C', 'panic=abort', '-C', 'lto=fat', '-C', 'codegen-units=1',
                    '-C', 'link-arg=--no-entry', '-C', 'link-arg=--strip-all',
                    '-C', 'target-feature=-bulk-memory,+bulk-memory-opt,-reference-types',
                    '-C', 'link-arg=-zstack-size=8192', '-C', 'link-arg=--initial-memory=65536',
                    '-C', 'link-arg=--max-memory=65536', '-o', str(module)], check=True)
    encoded = base64.b64encode(module.read_bytes()).decode()

html = '''<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">
<script type="application/mira-manifest+json">{"title":"Shot List"}</script>
<style>body{font:18px system-ui;padding:24px}#bar{height:10px;background:#ddd;border-radius:5px;overflow:hidden}#fill{height:100%;width:0;background:#111}button{font:inherit;padding:10px 14px;margin-top:16px}</style></head>
<body><main id="mira-companion-root"><h1>Shot List</h1><p id="status">Open Shot List on your glasses.</p><div id="bar"><div id="fill"></div></div>
<p>Swipe = next / previous shot. Tap = done. Hold = first shot not done.</p><button id="reset">Clear saved progress</button></main>
<script>
(function(){
  var KEY='shotlist-progress';
  function save(v){try{var r=miraCompanion.storeSet&&miraCompanion.storeSet(KEY,v);if(r&&r.catch)r.catch(function(){});}catch(e){}try{localStorage.setItem(KEY,v);}catch(e){}}
  function load(){
    var fromStore=Promise.resolve().then(function(){return miraCompanion.storeGet?miraCompanion.storeGet(KEY):null;}).catch(function(){return null;});
    return fromStore.then(function(v){if(v)return v;try{return localStorage.getItem(KEY);}catch(e){return null;}});
  }
  function show(m){
    var done=(m.d.match(/1/g)||[]).length;
    document.getElementById('status').textContent=(m.i>=m.n?'End of list':'Shot '+(m.i+1)+' of '+m.n)+' \\u2014 '+done+' of '+m.n+' done';
    document.getElementById('fill').style.width=(m.n?Math.round(done/m.n*100):0)+'%';
  }
  miraCompanion.onFromApp(function(m){if(m&&m.type==='state'){show(m);save(JSON.stringify(m));}});
  document.getElementById('reset').onclick=function(){
    try{var r=miraCompanion.storeRemove&&miraCompanion.storeRemove(KEY);if(r&&r.catch)r.catch(function(){});}catch(e){}
    try{localStorage.removeItem(KEY);}catch(e){}
    document.getElementById('status').textContent='Saved progress cleared. Reopen the app on your glasses to start fresh.';
  };
  load().then(function(v){
    var m=null;try{m=v?(typeof v==='string'?JSON.parse(v):v):null;}catch(e){}
    if(m&&m.type==='state')miraCompanion.sendToApp({type:'restore',k:m.k,i:m.i,d:m.d});
    else miraCompanion.sendToApp({type:'sync'});
  });
})();
</script>
<script type="application/mira-wasm">''' + encoded + '</script></body></html>'
validate_html(html)
output.write_text(html)
print(f'{output}  ({len(shots)} shots)')
