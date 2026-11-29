#!/usr/bin/env python3
"""단어장 단어의 표준어 악센트(높낮이) 자료 만들기 → data/pitch.js

출처: UniDic (unidic-lite 1.0.8 = UniDic 2.1.2, NINJAL·UniDic Consortium)의 aType(악센트 핵 위치).
UniDic 은 GPL v2.0 / LGPL v2.1 / New BSD 중 선택하는 라이선스이고, 이 사이트는 BSD 조건으로 써요.
라이선스 전문: data/LICENSE-UNIDIC.txt

사용법: node /tmp/dump.js 로 /tmp/all.json(단어 목록)을 만든 뒤 python3 tools/pitch_build.py
- 단어 하나가 형태소 하나로 분석되고, 그 읽기가 단어장 읽기와 같을 때만 넣어요.
  (복합어처럼 여러 형태소로 나뉘면 단어 전체의 악센트를 정확히 알 수 없어서 넣지 않아요.)
- 인사말 같은 감동사(こんにちは 등)는 문장 속 억양에 따라 달라서 넣지 않아요.
- aType 이 여러 개면 첫 번째(더 흔한 쪽)를 써요. 다른 값은 alt 로 남겨요.
"""
import json,os,re,sys
import fugashi
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.dirname(HERE)
tg=fugashi.Tagger()
def kata(s):return ''.join(chr(ord(c)+96) if 'ぁ'<=c<='ゖ' else c for c in s)
def words():
    D=json.load(open(sys.argv[1] if len(sys.argv)>1 else '/tmp/all.json'))
    for lv in ['N5','N4','N3','N2']:
        for g in D['L'][lv].get('VOCAB',[]):
            for line in g[1].split('\n'):
                p=line.split('|')
                if len(p)<3:continue
                jp,rd=p[0].strip(),(p[1].strip() or p[0].strip())
                yield lv,jp,rd
out={};skip=0;n=0
for lv,jp,rd in words():
    n+=1
    if re.search(r'[～〜・/（()）a-zA-Z0-9]',jp+rd) or not rd:skip+=1;continue
    toks=list(tg(jp))
    if len(toks)!=1:skip+=1;continue
    f=toks[0].feature
    if f.pos1 in ('感動詞','補助記号','助詞','助動詞'):skip+=1;continue
    at=getattr(f,'aType',None);kn=getattr(f,'kana',None) or ''
    if not at or at=='*' or kata(rd)!=kn:skip+=1;continue
    vals=[int(x) for x in str(at).split(',') if x.strip().isdigit()]
    if not vals:skip+=1;continue
    key=jp+'|'+rd
    if key in out:continue
    out[key]=vals[0] if len(vals)==1 else [vals[0],vals[1:]]
js='// 단어 악센트 자료 (tools/pitch_build.py 로 만들어요). 출처: UniDic 2.1.2 aType (BSD 라이선스, data/LICENSE-UNIDIC.txt)\nwindow.PITCHD='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n'
open(os.path.join(ROOT,'data','pitch.js'),'w').write(js)
print('words',n,'pitch',len(out),'skip',skip)
