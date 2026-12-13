#!/usr/bin/env python3
"""Assemble vendor/three (r187) + src/game.js + src/index.html en un seul fichier jeu/medina_fps.html.
Usage : python3 tools/bundle.py   (depuis la racine du dépôt)"""
import re, os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P=lambda *a: os.path.join(ROOT,*a)
core=open(P('vendor','three','three.core.js'),encoding='utf-8').read()
mod=open(P('vendor','three','three.module.js'),encoding='utf-8').read()
game=open(P('src','game.js'),encoding='utf-8').read()
html=open(P('src','index.html'),encoding='utf-8').read()
def parse(lst):  # "a, b as c" -> list of (local, exported)
    out=[]
    for p in lst.split(','):
        p=p.strip()
        if not p: continue
        m=re.match(r'(\w+)\s+as\s+(\w+)$',p)
        out.append((m.group(1),m.group(2)) if m else (p,p))
    return out
# core
m=re.search(r'^export \{([^}]*)\};\s*$',core,re.M)
core_ex=parse(m.group(1)); core_body=core[:m.start()]+core[m.end():]
core_js="const __core=(()=>{\n"+core_body+"\nreturn {"+",".join(f"{e}:{l}" for l,e in core_ex)+"};\n})();\n"
# module
lines=mod.split('\n')
imp=re.match(r'import \{([^}]*)\} from',lines[5]); assert imp
reexp=re.match(r'export \{([^}]*)\} from',lines[6]); assert reexp
imports=parse(imp.group(1)); reexports=parse(reexp.group(1))
rest='\n'.join(lines[7:])
m=re.search(r'^export \{([^}]*)\};\s*$',rest,re.M)
mod_ex=parse(m.group(1)); rest=rest[:m.start()]+rest[m.end():]
assert 'from ' not in re.sub(r'.*','',rest[:0])
mod_js=("const THREE=Object.freeze((()=>{\nconst {"+",".join(f"{e}:{l}" if e!=l else l for l,e in imports)+"}=__core;\n"
        +rest+"\nreturn {"+",".join(f"{e}:__core.{l}" for l,e in reexports)+","+",".join(f"{e}:{l}" for l,e in mod_ex)+"};\n})());\n")
g=game.split('\n'); assert g[0].startswith("import * as THREE from 'three'")
game_js='\n'.join(g[1:])
assert '</script' not in core_js+mod_js+game_js
bundle="// three.js r187 (MIT) inlined\n"+core_js+mod_js+"\n// ---- GAME ----\n"+game_js
new=re.sub(r'<script type="importmap">.*?</script>\n<script type="module" src="\./game\.js"></script>',
            lambda m: '<script type="module">\n'+bundle+'\n</script>', html, flags=re.S)
assert new!=html
open(P('jeu','medina_fps.html'),'w',encoding='utf-8').write(new)
open(P('tools','bundle_test.mjs'),'w',encoding='utf-8').write(core_js+mod_js+"console.log('REV',THREE.REVISION,Object.keys(THREE).length, typeof THREE.WebGLRenderer, typeof THREE.Scene);")
print(len(core_ex),len(imports),len(reexports),len(mod_ex))
print('OK ->', P('jeu','medina_fps.html'))
