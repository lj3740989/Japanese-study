#!/usr/bin/env python3
"""기사 읽기 자료 만들기 도구.

사용법:
  pip install fugashi unidic-lite --break-system-packages
  python3 tools/news_build.py 원본.json          # 검사 + data/news/<날짜>.js 생성 + manifest 갱신
  python3 tools/news_build.py 원본.json --check  # 검사만
  python3 tools/news_build.py 원본.json --replace  # 그날 파일을 덮어쓰기(다시 만들 때)
  python3 tools/news_build.py 날짜_links.json      # 실제 기사 추천 링크 등록 ({"date":..., "links":[{lv,t,url,src,ko,tip}]})

원본 JSON 형식 (기사 배열):
[{"date":"2026-11-29","lv":"N3","cat":"생활","t":"제목(일본어)","tk":"제목(한국어)",
  "sents":[{"jp":"본문 문장. 단어는 ⟪単語⟫로 감싸요","ko":"번역","g":[["문형","설명"]]}],
  "words":{"単語":["たんご","뜻"]},
  "qs":[{"q":"질문","o":["정답","오답","오답","오답"],"why":"해설"}],
  "links":[["사이트 이름","https://..."]]}]
- 정답은 항상 o[0] (화면에서 섞여요). 후리가나는 자동으로 달려요. 숫자+조수사는 후리가나를 달지 않아요.
- 실제 기사 문장을 옮기지 말고, 사실만 참고해서 새로 써요.
"""
import sys,os,re,json,glob
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.dirname(HERE)
sys.path.insert(0,HERE)
from autoruby import conv as _c
FIX=[('万​本{ぽん}','万​本{ぼん}'),('札{さつ}','札{ふだ}'),('た⟫数{すう}の','た⟫数{かず}の'),('雪道{せつどう}','雪道{ゆきみち}'),('見積{みつもり}書{しょ}','見積書{みつもりしょ}'),('二{に}重{じゅう}','二重{にじゅう}'),('一{いち}戸{こ}建{だ}て','一戸建{いっこだ}て'),('言{ゆ}','言{い}'),('好{よしみ}','好{こう}'),('化{ばけ}','化{か}'),('未{ひつじ}','未{み}'),('一日{ついたち}','一日{いちにち}'),('何時{いつ}','何時{なんじ}'),('一{いち}泊{はく}','一泊{いっぱく}'),('二{ふた}日{か}','二日{ふつか}'),('一{いち}杯{ばい}','一杯{いっぱい}'),('来{きた}る','来{く}る'),('重{じゅう}そう','重{おも}そう'),('六{むい}つ','六{むっ}つ'),('今日{こんにち}','今日{きょう}'),('車{しゃ}いす','車{くるま}いす'),('外国{がいこく}人{にん}','外国人{がいこくじん}'),('私{わたくし}','私{わたし}'),('日本{にっぽん}','日本{にほん}'),('明日{あす}','明日{あした}'),('大{たい}そうじ','大{おお}そうじ'),('大{だい}そうじ','大{おお}そうじ'),('一{いち}日{にち}','一日{いちにち}'),('一{いち}か','一{いっ}か'),('一{いち}回{かい}','一回{いっかい}'),('二{ふた}日間{かかん}','二日間{ふつかかん}'),('二{ふた}日{か}間{かん}','二日間{ふつかかん}'),('三{みっ}日{か}間{かん}','三日間{みっかかん}'),('節{ふし}約','節{せつ}約'),('一{いち}週間','一{いっ}週間'),('何{なん}かと','何{なに}かと'),('ゆず湯{とう}','ゆず湯{ゆ}'),('⟪筆{ひつ}⟫','⟪筆{ふで}⟫'),('よう店{てん}に','よう店{みせ}に'),('対象{たいしょう}に行{い}った','対象{たいしょう}に行{おこな}った'),('四{よん}人{にん}','四{よ}人{にん}'),('何{なん}を','何{なに}を'),('何{なん}が','何{なに}が'),('は何{なん}か。','は何{なに}か。'),('資料{しりょう}館{やかた}','資料{しりょう}館{かん}'),('開放{かいほう}日{にち}','開放{かいほう}日{び}'),('昨年{さくねん}行{い}った','昨年{さくねん}行{おこな}った'),('何{なん}に','何{なに}に'),('形{がた}を','形{かたち}を'),('⟪箱{ばこ}⟫','⟪箱{はこ}⟫'),('食用{しょくよう}油{ゆ}','食用油{しょくようあぶら}'),('何{なん}から','何{なに}から'),('一{いち}期{き}','一期{いっき}'),('雪{ゆき}が⟪降{お}り','雪{ゆき}が⟪降{ふ}り'),('雪{ゆき}が降{お}り','雪{ゆき}が降{ふ}り'),('まで⟪開{ひら}いて⟫います','まで⟪開{あ}いて⟫います'),('まで開{ひら}いていますか','まで開{あ}いていますか'),('米{べい}や','米{こめ}や'),('一{いち}度{ど}','一度{いちど}'),('一日{いちにち}中{ちゅう}','一日中{いちにちじゅう}'),('の⟪間{ま}⟫','の⟪間{あいだ}⟫'),('い⟫物{ぶつ}を','い⟫物{もの}を'),('⟪汗{はん}⟫','⟪汗{あせ}⟫'),('米{べい}と','米{こめ}と'),('いた⟫後{ご}、','いた⟫後{あと}、'),('集会{しゅうかい}所{しょ}','集会所{しゅうかいじょ}'),('⟪網{もう}⟫','⟪網{あみ}⟫'),('⟪羽{はね}⟫','⟪羽{わ}⟫'),('一{いち}年{ねん}中{ちゅう}','一年中{いちねんじゅう}'),('を年{とし}に','を年{ねん}に'),('ひばり村{そん}','ひばり村{むら}'),('一{いち}本{ぽん}','一本{いっぽん}'),('手{しゅ}を','手{て}を'),('年{ねん}の近','年{とし}の近'),('一点{いってん}物{ぶつ}','一点物{いってんもの}'),('の⟪輪{りん}⟫','の⟪輪{わ}⟫'),('研修{けんしゅう}も行{い}って','研修{けんしゅう}も行{おこな}って'),('い箱{ばこ}','い箱{はこ}'),('鉢{ばち}','鉢{はち}'),('つ⟫間{ま}に','つ⟫間{あいだ}に'),('獅子{しし}頭{あたま}','獅子頭{ししがしら}'),('年{ねん}こし','年{とし}こし'),('予{よ}約{やく}','予約{よやく}'),('ぶ⟫人{にん}','ぶ⟫人{ひと}'),('年{ねん}の初{はじ}め','年{とし}の初{はじ}め'),('干支{かんし}','干支{えと}'),('水{みず}道管{どうかん}','水道管{すいどうかん}'),('一{いち}軒{けん}','一軒{いっけん}'),('い⟫所{しょ}に住','い⟫所{ところ}に住'),('は何{なん}で作','は何{なに}で作'),('待{ま}つ間{ま}に','待{ま}つ間{あいだ}に'),('休業{きゅうぎょう}日{ひ}','休業日{きゅうぎょうび}'),('昨冬{さくとう}に行{い}った','昨冬{さくとう}に行{おこな}った'),('れ時{とき}⟫','れ時{どき}⟫'),('大{だい}掃除{そうじ}','大{おお}掃除{そうじ}'),('な⟫人{にん}が','な⟫人{ひと}が'),('き⟫紙{し}の','き⟫紙{かみ}の'),('道{どう}案内{あんない}','道案内{みちあんない}'),('契{契}約{やく}','契約{けいやく}'),('力{りょく}を合','力{ちから}を合'),('停留{ていりゅう}所{しょ}','停留所{ていりゅうじょ}'),('一{いち}品{ひん}','一品{いっぴん}'),('何分{なにぶん}で','何分{なんぷん}で'),('何人{なんぴと}','何人{なんにん}'),('歳{さい}暮{くれ}','歳暮{せいぼ}'),('年中{ねんちゅう}','年中{ねんじゅう}'),('⟪林{りん}⟫','⟪林{はやし}⟫'),('⟪十{じゅう}分{ふん}⟫','⟪十分{じゅうぶん}⟫'),('に行{い}ってきた','に行{おこな}ってきた'),('年{ねん}の終{お}わり','年{とし}の終{お}わり'),('誕生{たんじょう}日{にち}','誕生日{たんじょうび}'),('⟪降{お}りました','⟪降{ふ}りました'),('⟪力{りょく}を出','⟪力{ちから}を出'),('脱衣{だつい}所{しょ}','脱衣所{だついじょ}'),('い実{じつ}','い実{み}'),('ヨシ原{わら}','ヨシ原{はら}'),('で箱{ばこ}を','で箱{はこ}を'),('、箱{ばこ}を','、箱{はこ}を'),('て箱{ばこ}を','て箱{はこ}を'),('の箱{ばこ}の','の箱{はこ}の'),('中{ちゅう}のりんご','中{なか}のりんご'),('中{ちゅう}学校{がっこう}','中学校{ちゅうがっこう}'),('、中{ちゅう}に⟪穴','、中{なか}に⟪穴'),('人​が入{い}れる','人​が入{はい}れる'),('ら入{い}れる⟪露','ら入{はい}れる⟪露'),('ら入{い}れて、','ら入{はい}れて、'),('は、何{なん}で作','は、何{なに}で作'),('何{なん}も必要','何{なに}も必要'),('原{はら}材料費{ざいりょうひ}','原材料費{げんざいりょうひ}'),('排水{はいすい}口{くち}','排水口{はいすいこう}'),('表情{ひょうじょう}⟫を描{えが}く','表情{ひょうじょう}⟫を描{か}く'),('年​中{ちゅう}','年​中{じゅう}'),('様子{ようす}を描{えが}いて','様子{ようす}を描{か}いて'),('拍子{ひょうし}木{もく}','拍子木{ひょうしぎ}'),('拍子{ひょうし}木{き}','拍子木{ひょうしぎ}'),('年末{ねんまつ}に行{い}っている','年末{ねんまつ}に行{おこな}っている'),('る⟫人{にん}も多','る⟫人{ひと}も多'),('一{いち}年{ねん}になる','一年{いちねん}になる'),('個包{こづつみ}装{そう}','個包装{こほうそう}')]
AUDIT_FIX=[('約{やく}束{たば}','約束{やくそく}'),('節{ふし}約{やく}','節約{せつやく}'),('気{き}に入{はい}','気{き}に入{い}'),('父{ちち}さん','父{とう}さん'),('母{はは}さん','母{かあ}さん'),('次{つぎ}第{だい}','次第{しだい}'),('次{じ}第{だい}','次第{しだい}'),('四{よん}つ','四{よっ}つ'),('株式{かぶしき}会社{かいしゃ}','株式会社{かぶしきがいしゃ}'),('何{なん}分{ふん}','何{なん}分{ぷん}'),('いつの間{あいだ}に','いつの間{ま}に'),('歩{あり}く','歩{ある}く'),('兄{あに}ちゃん','兄{にい}ちゃん'),('重{じゅう}そう','重{おも}そう'),('誕生{たんじょう}日{ひ}','誕生{たんじょう}日{び}'),('レジ袋{ふくろ}','レジ袋{ぶくろ}'),('パン作{つく}り','パン作{づく}り'),('菓子{かし}作{つく}り','菓子{かし}作{づく}り'),('午前{ごぜん}中{なか}','午前中{ごぜんちゅう}')]
C=set('時分秒円人名歳回日月年階台本冊箱脚字件点杯倍週万千百億度番号枚泊期代目種割軒間類')
def conv(t):
    o=''.join(p if not p.strip() else _c(p) for p in re.split(r'(\s+)',t))
    def f(m):
        d,k,r=m.groups()
        if k[0] in C and all(c in C for c in k):return d+k+'​'
        return d+'​'+k+'{'+r+'}'
    o=re.sub(r'(\d)([一-龯々]+)\{([^}]+)\}',f,o)
    for a,b in FIX:o=o.replace(a,b)
    o=re.sub(r'方\{ほう\}(?!がいい|がよ)','方{かた}',o)
    o=re.sub(r'曜\{([^}]*)\}日\{ひ\}',r'曜{\1}日{び}',o)
    o=re.sub(r'((?:館|用|終|越|望|生)\{[^}]*\})日\{ひ\}',r'\1日{び}',o)
    o=o.replace('何分{なにぶん}かか','何分{なんぷん}かか')
    for a2,b2 in AUDIT_FIX:o=o.replace(a2,b2)
    return o
plain=lambda s:re.sub(r'\{[^}]*\}','',s).replace('​','')
def check(arts):
    err=[]
    for i,a in enumerate(arts):
        p=f'[{i}] {a.get("t","")[:20]}'
        for k in ['date','lv','cat','t','tk','sents','words','qs','links']:
            if k not in a:err.append(f'{p}: {k} 없음')
        if a.get('lv') not in ('N4','N3','N2','N1'):err.append(f'{p}: lv 값 오류')
        if not re.match(r'^\d{4}-\d{2}-\d{2}$',a.get('date','')):err.append(f'{p}: date 형식 오류')
        marked=set()
        for s in a.get('sents',[]):
            if not s.get('jp') or not s.get('ko'):err.append(f'{p}: 문장에 jp/ko 없음')
            for w in re.findall(r'⟪(.*?)⟫',s.get('jp','')):marked.add(w)
        for w in marked:
            if w not in a.get('words',{}):err.append(f'{p}: ⟪{w}⟫ 뜻이 words에 없음')
        for w,v in a.get('words',{}).items():
            if not (isinstance(v,list) and len(v)==2):err.append(f'{p}: words[{w}] 형식 오류')
        for q in a.get('qs',[]):
            o=q.get('o',[])
            if len(o)<3 or len(set(o))!=len(o):err.append(f'{p}: 보기 수 부족이거나 중복: {q.get("q","")[:15]}')
        if len(a.get('sents',[]))<4:err.append(f'{p}: 문장이 너무 적어요(4개 이상)')
        if len(a.get('qs',[]))<2:err.append(f'{p}: 문제가 2개 이상 필요해요')
    return err
def links_main(obj):
    d=obj.get('date','');L=obj.get('links',[]);err=[]
    if not re.match(r'^\d{4}-\d{2}-\d{2}$',d):err.append('date 형식 오류')
    for i,x in enumerate(L):
        for k in ['lv','t','url','src','ko']:
            if not x.get(k):err.append(f'links[{i}]: {k} 없음')
        if x.get('lv') not in ('N4','N3','N2','N1'):err.append(f'links[{i}]: lv 값 오류')
        if not str(x.get('url','')).startswith('https://'):err.append(f'links[{i}]: url은 https://로 시작해야 해요')
    man_p=os.path.join(ROOT,'data/news/manifest.js');man=[]
    if os.path.exists(man_p):
        m=re.search(r'window\.NEWS_MANIFEST=(\[.*\]);',open(man_p,encoding='utf8').read(),re.S)
        if m:man=json.loads(m.group(1))
    old={x['url'] for m in man if m['d']!=d for x in m.get('l',[])}
    for x in L:
        if x.get('url') in old:err.append(f'이미 소개한 링크: {x["url"]}')
    if err:print('\n'.join(err));sys.exit(1)
    if '--check' in sys.argv:print('OK 링크',len(L));return
    e=next((m for m in man if m['d']==d),None)
    if not e:e={'d':d,'a':[]};man.append(e)
    e['l']=[{k:x[k] for k in ('lv','t','url','src','ko','tip') if x.get(k)} for x in L]
    man.sort(key=lambda x:x['d'],reverse=True)
    open(man_p,'w',encoding='utf8').write('// 매일 추가되는 기사 목록 (tools/news_build.py가 갱신)\nwindow.NEWS_MANIFEST='+json.dumps(man,ensure_ascii=False)+';\n')
    print('완료: 링크',len(L),'개',d)
def main():
    src=sys.argv[1];arts=json.load(open(src,encoding='utf8'))
    if isinstance(arts,dict):return links_main(arts)
    err=check(arts)
    if err:print('\n'.join(err));sys.exit(1)
    if '--check' in sys.argv:print('OK',len(arts));return
    days={}
    for a in arts:days.setdefault(a['date'],[]).append(a)
    man_p=os.path.join(ROOT,'data/news/manifest.js')
    man=[]
    if os.path.exists(man_p):
        m=re.search(r'window\.NEWS_MANIFEST=(\[.*\]);',open(man_p,encoding='utf8').read(),re.S)
        if m:man=json.loads(m.group(1))
    for d,lst in days.items():
        fp=os.path.join(ROOT,f'data/news/{d}.js');old=[]
        if os.path.exists(fp) and '--replace' not in sys.argv:
            m=re.search(r'NEWS_DAY\("[^"]+",(\[.*\])\);',open(fp,encoding='utf8').read(),re.S)
            if m:old=json.loads(m.group(1))
        n={lv:sum(1 for x in old if x['lv']==lv) for lv in ('N4','N3','N2','N1')}
        for a in lst:
            n[a['lv']]+=1;a['id']=f"{d}-{a['lv'].lower()}-{n[a['lv']]}"
            a['t']=conv(a['t'])
            for s in a['sents']:s['jp']=conv(s['jp'])
            for q in a['qs']:q['q']=conv(q['q']);q['o']=[conv(o) for o in q['o']];q.setdefault('a',0)
        allx=old+lst
        open(fp,'w',encoding='utf8').write(f'// {d} 기사 (기사 형식으로 새로 쓴 학습용 글)\nNEWS_DAY("{d}",'+json.dumps(allx,ensure_ascii=False)+');\n')
        keep=next((x.get('l') for x in man if x['d']==d and x.get('l')),None)
        man=[x for x in man if x['d']!=d]
        man.append({**({'l':keep} if keep else {}),'d':d,'a':[{'id':x['id'],'lv':x['lv'],'cat':x['cat'],'t':plain(x['t']),'tk':x['tk']} for x in allx]})
    man.sort(key=lambda x:x['d'],reverse=True)
    open(man_p,'w',encoding='utf8').write('// 매일 추가되는 기사 목록 (tools/news_build.py가 갱신)\nwindow.NEWS_MANIFEST='+json.dumps(man,ensure_ascii=False)+';\n')
    print('완료:',', '.join(f'{d} {len(v)}편' for d,v in days.items()))
if __name__=='__main__':main()
