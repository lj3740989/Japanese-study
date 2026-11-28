import re,fugashi,sys,json
t=fugashi.Tagger()
k2h=lambda s:''.join(chr(ord(c)-0x60) if 'ァ'<=c<='ヶ' else c for c in s)
OV={'日本':'にほん','私':'わたし','明日':'あした','日本語':'にほんご','日本人':'にほんじん','何度':'なんど','一言':'ひとこと','今日中':'きょうじゅう','半年前':'はんとしまえ','一番':'いちばん','孫':'まご','10部':'10部','左側':'ひだりがわ','店長':'てんちょう','駐輪場':'ちゅうりんじょう','市立':'しりつ','約':'やく','第':'だい','受付':'うけつけ','材料費':'ざいりょうひ','申し込み':'もうしこみ','平日':'へいじつ','土日':'どにち','当日':'とうじつ','結婚祝い':'けっこんいわい','一生懸命':'いっしょうけんめい','入口':'いりぐち','見学':'けんがく','書店':'しょてん','返却':'へんきゃく','期間':'きかん','駅員':'えきいん','書類':'しょるい','資料':'しりょう','部長':'ぶちょう','会議室':'かいぎしつ','説明書':'せつめいしょ','祖母':'そぼ','歳':'さい','咳':'せき'}
KJ=re.compile(r'[一-龯々〆ヶ]')
seen={}
def ruby_tok(surf,read):
    if not KJ.search(surf):return surf
    segs=re.findall(r'[一-龯々〆ヶ]+|[^一-龯々〆ヶ]+',surf)
    pat='^'+''.join('(.+?)' if KJ.match(s) else re.escape(k2h(s)) for s in segs)+'$'
    m=re.match(pat,read)
    if not m:return None
    out=[];gi=0
    for s in segs:
        if KJ.match(s):out.append(f'{s}{{{m.group(gi+1)}}}');gi+=1
        else:out.append(s)
    return ''.join(out)
def conv(text):
    if '{' in text:return text
    res=[];i=0
    # apply overrides greedily first by marking
    for w,r in sorted(OV.items(),key=lambda x:-len(x[0])):
        text=text.replace(w,f'\x00{len(res)}\x00');res.append((w,r))
    out=''
    for part in re.split(r'(\x00\d+\x00)',text):
        mm=re.match(r'\x00(\d+)\x00',part)
        if mm:
            w,r=res[int(mm.group(1))]
            rt=ruby_tok(w,r) if KJ.search(w) else w
            out+=rt or f'{w}'
            seen[w]=r;continue
        for x in t(part):
            s=x.surface;r=k2h(x.feature.kana or s) if KJ.search(s) else s
            if KJ.search(s):
                rt=ruby_tok(s,r)
                if rt is None:print('ALIGNFAIL',s,r,file=sys.stderr);rt=s
                seen[s]=r;out+=rt
            else:out+=s
        # keep original whitespace: fugashi drops spaces
    return out
