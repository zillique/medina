#!/usr/bin/env python3
"""Applique un diff unifié (un seul fichier), sans git.
Usage (depuis la racine) : python3 tools/apply_patch.py patches/X.diff [fichier_cible]
Équivalent avec git : git apply patches/X.diff"""
import sys, re
d = open(sys.argv[1], encoding='utf-8').read().split('\n')
tgt = sys.argv[2] if len(sys.argv) > 2 else next(l[6:].split('\t')[0] for l in d if l.startswith('+++ b/'))
src = open(tgt, encoding='utf-8').read().split('\n'); out = []; pos = 0; i = 0
while i < len(d):
    m = re.match(r'@@ -(\d+)(?:,(\d+))? \+\d+(?:,\d+)? @@', d[i])
    if not m: i += 1; continue
    start = int(m.group(1)) - 1; out += src[pos:start]; pos = start; i += 1
    while i < len(d) and not d[i].startswith('@@'):
        l = d[i]
        if l.startswith(' ') or l == '' and i < len(d) - 1 and d[i + 1][:1] in ' +-':
            assert src[pos] == l[1:], f'contexte différent ligne {pos + 1}'; out.append(src[pos]); pos += 1
        elif l.startswith('-'):
            assert src[pos] == l[1:], f'suppression différente ligne {pos + 1}'; pos += 1
        elif l.startswith('+'):
            out.append(l[1:])
        i += 1
out += src[pos:]
open(tgt, 'w', encoding='utf-8').write('\n'.join(out)); print('OK', tgt)
