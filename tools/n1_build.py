# N1 데이터 빌드: tools/n1_src/* (후리가나 없는 원문) → data/n1/*.js
# 사용: python3 tools/n1_build.py [--words]   (--words: 자동 읽기 목록을 출력해 검토)
import json, re, sys, os, subprocess
sys.path.insert(0, os.path.dirname(__file__))
import autoruby as AR
R = os.path.join(os.path.dirname(__file__), '..')
S = os.path.join(os.path.dirname(__file__), 'n1_src')
OUT = os.path.join(R, 'data', 'n1')
os.makedirs(OUT, exist_ok=True)

# 자동 읽기가 틀리기 쉬운 말: 여기서 바로잡아요 (표기 → 읽기)
AR.OV.pop('約', None)
AR.OV.update({'受講後':'じゅこうご','二十歳':'はたち','強い日差し':'つよいひざし','精一杯':'せいいっぱい','外国人':'がいこくじん','書き留め':'かきとめ','一週間':'いっしゅうかん','一本ずつ':'いっぽんずつ','水道管':'すいどうかん','契約':'けいやく','何気なく':'なにげなく','新入社員':'しんにゅうしゃいん','音沙汰':'おとさた','検査着':'けんさぎ','十二月十日':'じゅうにがつとおか','十二月二十四日':'じゅうにがつにじゅうよっか','狭め':'せまめ','何時':'なんじ','山道':'やまみち','形になって':'かたちになって','運転しない方':'うんてんしないかた','以上の方法':'いじょうのほうほう','お持ちの方':'おもちのかた','言い方':'いいかた','近所の方':'きんじょのかた','学生の方':'がくせいのかた','来年度':'らいねんど','十一月三十日':'じゅういちがつさんじゅうにち','二十日':'はつか','七日以上':'なのかいじょう','来月一日':'らいげつついたち','二人一組':'ふたりひとくみ','一月中旬':'いちがつちゅうじゅん','一か月':'いっかげつ','出さんばかり':'ださんばかり','光を当て':'ひかりをあて','印刷所':'いんさつじょ',
 '一言':'ひとこと','何度':'なんど','何日':'なんにち','何人':'なんにん','何枚':'なんまい','何冊':'なんさつ','何十年':'なんじゅうねん','何百冊':'なんびゃくさつ','何億円':'なんおくえん','何万人':'なんまんにん','何回':'なんかい','何も':'なにも','何を':'なにを','何が':'なにが','何か':'なにか','何の':'なんの','何で':'なんで','何でも':'なんでも',
 '一人':'ひとり','二人':'ふたり','一つ':'ひとつ','二つ':'ふたつ','三つ':'みっつ','一日':'いちにち','一日中':'いちにちじゅう','今日中':'きょうじゅう','十数分':'じゅうすうふん',
 '一目':'いちもく','一理':'いちり','一概':'いちがい','一律':'いちりつ','一向':'いっこう','一切':'いっさい','一挙':'いっきょ','一気':'いっき','一筋縄':'ひとすじなわ','一喜一憂':'いっきいちゆう','一歩':'いっぽ','一段落':'いちだんらく','一度':'いちど','一部':'いちぶ','一番':'いちばん','一方':'いっぽう','一見':'いっけん','一変':'いっぺん','一層':'いっそう',
 '大人':'おとな','上手':'じょうず','下手':'へた','明日':'あした','昨日':'きのう','今朝':'けさ','今年':'ことし','今度':'こんど','今回':'こんかい','今後':'こんご','今さら':'いまさら','今では':'いまでは',
 '手間':'てま','手際':'てぎわ','手分け':'てわけ','手入れ':'ていれ','手がかり':'てがかり','手放す':'てばなす','手放さ':'てばなさ','手放し':'てばなし','手配':'てはい','手元':'てもと',
 '日差し':'ひざし','日常':'にちじょう','日本':'にほん','日本語':'にほんご','日曜':'にちよう','日曜日':'にちようび','土曜':'どよう','土曜日':'どようび','金曜日':'きんようび','水曜':'すいよう','水曜日':'すいようび','火曜':'かよう','木曜':'もくよう',
 '十月':'じゅうがつ','十二日':'じゅうににち','四月':'しがつ','七月':'しちがつ','八月':'はちがつ','九月':'くがつ','三月':'さんがつ','六月':'ろくがつ','十月一日':'じゅうがつついたち','七月一日':'しちがつついたち','九月一日':'くがつついたち','八月三十一日':'はちがつさんじゅういちにち','九月二十日':'くがつはつか','三月末日':'さんがつまつじつ',
 '入社':'にゅうしゃ','私':'わたし','僕':'ぼく','先方':'せんぽう','他社':'たしゃ','他人':'たにん','皆様':'みなさま','皆さん':'みなさん',
 '背表紙':'せびょうし','余白':'よはく','付箋':'ふせん','風情':'ふぜい','情緒':'じょうちょ','市場':'しじょう',
 '行う':'おこなう','行い':'おこない','行わ':'おこなわ','行われ':'おこなわれ',
 '最中':'さいちゅう','最後':'さいご','最初':'さいしょ','最も':'もっとも','最近':'さいきん',
 '人気':'にんき','人柄':'ひとがら','人手':'ひとで','人見知り':'ひとみしり','人間':'にんげん','人々':'ひとびと','人工林':'じんこうりん',
 '気配':'けはい','生き生き':'いきいき','生き方':'いきかた','生まれつき':'うまれつき','生み出す':'うみだす','生む':'うむ','生ま':'うま',
 '以外':'いがい','海外':'かいがい','郊外':'こうがい','外部':'がいぶ',
 'その分':'そのぶん','分刻み':'ふんきざみ','十分だけ':'じっぷんだけ','十分楽しめる':'じゅうぶんたのしめる','十分に':'じゅうぶんに','十分です':'じゅうぶんです','十分な':'じゅうぶんな','十分だ':'じゅうぶんだ','十分ね':'じゅうぶんね',
 '辛い':'つらい','空き地':'あきち','雑草':'ざっそう','寝転ん':'ねころん','鉄瓶':'てつびん','黒ずん':'くろずん','欠け':'かけ','座り心地':'すわりごこち','沸く':'わく',
 '口答え':'くちごたえ','行列':'ぎょうれつ','眉唾':'まゆつば','白紙':'はくし','先約':'せんやく','内密':'ないみつ','大役':'たいやく','長居':'ながい','お品':'おしな','着任':'ちゃくにん','早々':'そうそう','一存':'いちぞん',
 '経理部':'けいりぶ','総務':'そうむ','広報':'こうほう','役員':'やくいん','人事部':'じんじぶ','必修':'ひっしゅう','令和':'れいわ','年度':'ねんど','本社':'ほんしゃ','支社':' ししゃ'.strip(),
 '要旨':'ようし','題目':'だいもく','先行研究':'せんこうけんきゅう','考察':'こうさつ','学会':'がっかい',
 '紹介状':'しょうかいじょう','問診票':'もんしんひょう','保険証':'ほけんしょう','差額':'さがく','血液':'けつえき',
 '段ボール箱':'だんぼーるばこ','蛇口':'じゃぐち','管理組合':'かんりくみあい','給水':'きゅうすい','断続的':'だんぞくてき','くみ置き':'くみおき',
 '端末':'たんまつ','愛着':'あいちゃく','本棚':'ほんだな','厚み':'あつみ',
 '下草':'したくさ','土砂':'どしゃ','密集':'みっしゅう','森林':'しんりん','国土':'こくど',
 '中央値':'ちゅうおうち','年収':'ねんしゅう','平均':'へいきん',
 '師匠':'ししょう','職人':'しょくにん','伝統工芸':'でんとうこうげい',
 '和菓子':'わがし','お饅頭':'おまんじゅう','お盆':'おぼん',
 '菜園':'さいえん','屋上':'おくじょう','顔なじみ':'かおなじみ','立ち話':'たちばなし','畑仕事':'はたけしごと','収穫':'しゅうかく',
 '入館料':'にゅうかんりょう','常設展':'じょうせつてん','館長':'かんちょう','立ち寄って':'たちよって',
 '送迎':'そうげい','忘年会':'ぼうねんかい','貸し切り':'かしきり','川沿い':'かわぞい','足の悪い':'あしのわるい',
 '代休':'だいきゅう','運動会':'うんどうかい','清掃':'せいそう',
 '通話':'つうわ','使い放題':'つかいほうだい','料金':'りょうきん',
 '野外':'やがい','受講料':'じゅこうりょう','受講':'じゅこう','抽選':'ちゅうせん','保険料':'ほけんりょう','別途':'べっと','在住':'ざいじゅう','在勤':'ざいきん','在学':'ざいがく',
 '見出し':'みだし','落とし穴':'おとしあな','引き出し':'ひきだし','便箋':'びんせん','気遣う':'きづかう','一通一通':'いっつういっつう',
 '店主':'てんしゅ','購入履歴':'こうにゅうりれき','引き継ぐ':'ひきつぐ',
 '出張旅費':'しゅっちょうりょひ','精算':'せいさん','領収書':'りょうしゅうしょ','原本':'げんぽん','一本化':'いっぽんか',
 '見積書':'みつもりしょ','納品':'のうひん','納期':'のうき','両案':'りょうあん',
 '閲覧室':'えつらんしつ','空調':'くうちょう','改修':'かいしゅう','児童書':'じどうしょ','地域資料':'ちいきしりょう','職員':'しょくいん',
 '江戸':'えど','平易':'へいい','著者':'ちょしゃ','本書':'ほんしょ',
 '未満':'みまん','翌日':'よくじつ','翌週':'よくしゅう','定着':'ていちゃく',
 '機械翻訳':'きかいほんやく','精度':'せいど','初対面':'しょたいめん',
 '是非':'ぜひ','原子力':'げんしりょく','人工知能':'じんこうちのう',
 '働き盛り':'はたらきざかり','担い手':'にないて','防災訓練':'ぼうさいくんれん','在宅勤務':'ざいたくきんむ',
 '取り残され':'とりのこされ','食い違い':'くいちがい','思い切って':'おもいきって',
 '目的地':'もくてきち','道順':'みちじゅん','矢印':'やじるし','遠回り':'とおまわり',
 '受験生':'じゅけんせい','合否':'ごうひ','面接官':'めんせつかん','塾':'じゅく','十数分':'じゅうすうふん',
 '看病':'かんびょう','息苦しい':'いきぐるしい','美徳':'びとく',
 '夕日':'ゆうひ','移ろい':'うつろい','細部':'さいぶ',
 '共働き':'ともばたらき','遊具':'ゆうぐ','秘密基地':'ひみつきち','注意書き':'ちゅういがき','立ち入り禁止':'たちいりきんし','札':'ふだ',
 '思いやり':'おもいやり','手を差し伸べよう':'てをさしのべよう','涙':'なみだ','偏り':'かたより','視野':'しや',
 '大雪':'おおゆき','大雨':'おおあめ','大声':'おおごえ','大げさ':'おおげさ','大役':'たいやく','大幅':'おおはば','大型':'おおがた','大事':'だいじ','大切':'たいせつ','大変':'たいへん','大丈夫':'だいじょうぶ','大笑い':'おおわらい',
 '気さく':'きさく','腑':'ふ','物議':'ぶつぎ','醸した':'かもした','虫がいい':'むしがいい','不問':'ふもん','的外れ':'まとはずれ','身にしみた':'みにしみた','難色':'なんしょく',
 '冬山':'ふゆやま','軽装':'けいそう','包み隠さず':'つつみかくさず','物おじ':'ものおじ','取り乱した':'とりみだした','実を結び':'みをむすび','花を添え':'はなをそえ','根を下ろし':'ねをおろし','芽を摘み':'めをつみ','陳謝':'ちんしゃ','謝絶':'しゃぜつ','代謝':'たいしゃ','折半':'せっぱん','余談':'よだん','予断':'よだん','面持ち':'おももち','赴き':'おもむき','無口':'むくち','無愛想':'ぶあいそう','互角':'ごかく','波紋':'はもん','波長':'はちょう','波乱':'はらん','波及':'はきゅう','核心':'かくしん','中核':'ちゅうかく','耐え抜き':'たえぬき',
 '手がけた':'てがけた','手がける':'てがける','見落として':'みおとして','見落とし':'みおとし','見計らって':'みはからって','見計らう':'みはからう','見合わせて':'みあわせて','見合わせる':'みあわせる','見なす':'みなす','見なします':'みなします','見なして':'みなして','見なし':'みなし','重宝':'ちょうほう','未練':'みれん',
 '結婚':'けっこん','光栄':'こうえい','若気':'わかげ','贅沢':'ぜいたく','感激':'かんげき',
 '素人':'しろうと','柄の部分':'えのぶぶん','他の':'ほかの','外では':'そとでは','外に預け':'そとにあずけ','外にある':'そとにある','外にまで':'そとにまで','何もない':'なにもない','泣き出さん':'なきださん','何気ない':'なにげない','以上の方':'いじょうのかた','する方は':'するかたは','初めての方':'はじめてのかた','担当の方':'たんとうのかた','何に':'なにに','何より':'なにより','その間':'そのあいだ','二本':'にほん','終了日':'しゅうりょうび','誕生日':'たんじょうび','予定通り':'よていどおり','予定どおり':'よていどおり','堪え':'たえ','言う':'いう','言わ':'いわ','言い':'いい','言え':'いえ','言っ':'いっ','玄人':'くろうと',
})
KJ = re.compile(r'[一-龯々〆ヶ]')
CONV_SEEN = {}

def cv(s):
    if not isinstance(s, str) or not KJ.search(s): return s
    out = AR.conv(s)
    for m in re.finditer(r'([一-龯々〆ヶ]+)\{([^}]+)\}', out): CONV_SEEN[m.group(1)] = m.group(2)
    return out

def kana_of(s):
    # 문장 전체 읽기(히라가나). 문법 예문 두 번째 칸에 써요.
    out = ''
    for w, r in sorted(AR.OV.items(), key=lambda x: -len(x[0])): pass
    for x in AR.t(s):
        sf = x.surface
        if KJ.search(sf):
            ov = AR.OV.get(sf)
            out += ov if ov else AR.k2h(x.feature.kana or sf)
        else: out += sf
    return out

def existing():
    js = ("global.window=global;const fs=require('fs');const h=fs.readFileSync('index.html','utf8');"
          "for(const m of h.matchAll(/src=\"(data\\/[^\"]+)\"/g)){if(m[1].includes('/n1/'))continue;try{require(process.cwd()+'/'+m[1])}catch(e){}}"
          "process.stdout.write(JSON.stringify({N5:{VOCAB,KANJI},N4,N3,N2}))")
    D = json.loads(subprocess.run(['node', '-e', js], cwd=R, check=True, capture_output=True, text=True).stdout)
    words, kanji = set(), set()
    for lv, L in D.items():
        if lv == 'N1': continue
        for g, t in L.get('VOCAB', []):
            for ln in t.split('\n'):
                if '|' in ln: words.add(ln.split('|')[0].strip()); words.add(ln.split('|')[0].strip() + '|' + AR.k2h(ln.split('|')[1].strip() or ln.split('|')[0].strip()))
        for g, t in L.get('KANJI', []):
            for ln in t.split('\n'):
                if '|' in ln: kanji.add(ln.split('|')[0].strip())
    return words, kanji

def groups(path):
    G = []
    for ln in open(path, encoding='utf8'):
        ln = ln.rstrip('\n')
        if ln.startswith('## '): G.append([ln[3:].strip(), []])
        elif '|' in ln: G[-1][1].append(ln.strip())
    return G

def js_str(s): return '`' + s.replace('\\', '\\\\').replace('`', '\\`').replace('${', '\\${') + '`'

def main():
    words, kanji = existing()
    # 단어
    vg, seen, drop = [], set(), []
    for f in sorted(x for x in os.listdir(S) if x.startswith('vocab')):
        for name, lines in groups(os.path.join(S, f)):
            keep = []
            for ln in lines:
                jp, rd, ko = ln.split('|', 2)
                base = jp[:-2] if jp.endswith('する') else None
                # 같은 표기라도 읽기가 다르면 다른 단어로 봐요(市場 しじょう / いちば). 읽기까지 같으면 이미 있는 단어예요.
                same = jp in words and (f'{jp}|{AR.k2h(rd)}' in words or not any(w.startswith(jp + '|') for w in words))
                if same or jp in seen or (base and (base in words or base in seen)): drop.append(jp); continue
                seen.add(jp)
                if re.fullmatch(r'[ァ-ヶー・]+', jp): rd = jp
                else:
                    for K in re.findall(r'[ァ-ヶー]+', jp):
                        h = AR.k2h(K).replace('ー', 'ー')
                        if h in rd: rd = rd.replace(h, K, 1)
                keep.append(f'{jp}|{rd}|{ko}')
            if keep: vg.append([name, keep])
    with open(os.path.join(OUT, 'vocab.js'), 'w', encoding='utf8') as o:
        o.write('// N1 단어 (N5~N2 단어는 제외). 원본: tools/n1_src/vocab*.txt\nwindow.N1=window.N1||{};\nN1.VOCAB=[\n')
        o.write(',\n'.join(f'[{json.dumps(n, ensure_ascii=False)},{js_str(chr(10).join(k))}]' for n, k in vg))
        o.write('];\n')
    nv = sum(len(k) for _, k in vg)
    # 한자
    kg, kd = [], []
    for name, lines in groups(os.path.join(S, 'kanji.txt')):
        keep = []
        for ln in lines:
            c = ln.split('|')[0]
            if c in kanji or any(c == x.split('|')[0] for g in kg for x in g[1]) or any(c == x.split('|')[0] for x in keep): kd.append(c); continue
            keep.append(ln)
        if keep: kg.append([name, keep])
    with open(os.path.join(OUT, 'kanji.js'), 'w', encoding='utf8') as o:
        o.write('// N1 한자: "한자|한국 훈음|음독|훈독|예시 단어(읽기, 뜻)" (N5~N2 한자는 제외)\nwindow.N1=window.N1||{};\nN1.KANJI=[\n')
        o.write(',\n'.join(f'[{json.dumps(n, ensure_ascii=False)},{js_str(chr(10).join(k))}]' for n, k in kg))
        o.write('];\n')
    nk = sum(len(k) for _, k in kg)
    # 문법
    ns = {}; exec(open(os.path.join(S, 'grammar.py'), encoding='utf8').read(), ns)
    GR = [[cat, [{'t': t, 'm': m, 'd': d, 'ex': [[jp, kana_of(jp), ko] for jp, ko in ex]} for t, m, d, ex in items]] for cat, items in ns['G']]
    with open(os.path.join(OUT, 'grammar.js'), 'w', encoding='utf8') as o:
        o.write('// N1 문법: {t: 형태, m: 한 줄 뜻, d: 설명, ex: [[일본어, 읽기, 한국어]...]}. 원본: tools/n1_src/grammar.py\nwindow.N1=window.N1||{};\nN1.GRAMMAR=')
        o.write(json.dumps(GR, ensure_ascii=False, indent=0)); o.write(';\n')
    ng = sum(len(x[1]) for x in GR)
    # 연습 문제
    P = {}
    for f in sorted(x for x in os.listdir(S) if re.fullmatch(r'p\d+\.json', x)):
        for k, v in json.load(open(os.path.join(S, f), encoding='utf8')).items(): P.setdefault(k, []).extend(v)
    def convert(P):
        def C(x, keys):
            for k in keys:
                if k in x:
                    if isinstance(x[k], list): x[k] = [cv(i) for i in x[k]]
                    else: x[k] = cv(x[k])
        for x in P.get('BUNMYAKU', []) + P.get('IIKAE', []) + P.get('GQ', []): C(x, ['s', 'o'])
        for x in P.get('YOHO', []): C(x, ['w', 'o'])
        for x in P.get('NARABE', []): C(x, ['b', 'p', 'e'])
        for k in ['BUNSHO', 'READING', 'CHUBUN', 'CHOBUN', 'TOGO', 'SHUCHO', 'JOHO']:
            for x in P.get(k, []):
                C(x, ['text', 'notice'])
                for q in x['qs']: C(q, ['q', 'o'])
        for k in ['LISTEN', 'GAIYO', 'TOGOL']:
            for x in P.get(k, []):
                C(x, ['sit', 'q', 'o']); x['lines'] = [[v, cv(t)] for v, t in x['lines']]
        for x in P.get('SOKUJI', []): C(x, ['s', 'o'])
    convert(P)
    keys = ['READING','LISTEN','GQ','KYOMI','HYOKI','BUNMYAKU','IIKAE','YOHO','NARABE','BUNSHO','CHUBUN','CHOBUN','JOHO','HATSUWA','SOKUJI','GAIYO','GOKEI','TOGO','SHUCHO','TOGOL']
    with open(os.path.join(OUT, 'init.js'), 'w', encoding='utf8') as o:
        o.write("// N1 데이터 초기화 (N1에는 表記·語形成·発話表現이 없어요)\nwindow.N1=window.N1||{};\nfor(const k of " + json.dumps(keys) + ")N1[k]=N1[k]||[];\n")
    groupsA = ['KYOMI','BUNMYAKU','IIKAE','YOHO','GQ','NARABE','BUNSHO']
    groupsB = ['READING','CHUBUN','CHOBUN','TOGO','SHUCHO','JOHO']
    groupsC = ['LISTEN','GAIYO','SOKUJI','TOGOL']
    for fn, ks, title in [('practice.js', groupsA, '문자·어휘·문법'), ('practice2.js', groupsB, '독해'), ('practice3.js', groupsC, '청해')]:
        with open(os.path.join(OUT, fn), 'w', encoding='utf8') as o:
            o.write(f'// N1 연습 문제: {title}. 원본: tools/n1_src/p*.json (후리가나는 tools/n1_build.py가 붙여요)\n')
            for k in ks:
                if P.get(k): o.write(f'for(const x of {json.dumps(P[k], ensure_ascii=False)})N1.{k}.push(x);\n')
    # 실전 모의고사 전용 세트: 연습 문제은행과 섞이지 않게 따로 만들어요 (tools/n1_src/mock<번호>_*.json)
    def norm(t): return re.sub(r'[\s{}（）()、。「」]|\{[^}]*\}', '', t or '')
    seenP = set()
    for k, v in P.items():
        for x in v:
            for f in ('s', 'text', 'notice', 'sit', 'w'):
                if x.get(f): seenP.add(norm(x[f])[:40])
    sets = {}
    for f in sorted(os.listdir(S)):
        m = re.fullmatch(r'mock(\d+)_\w+\.json', f)
        if m:
            for k, v in json.load(open(os.path.join(S, f), encoding='utf8')).items(): sets.setdefault(m.group(1), {}).setdefault(k, []).extend(v)
    overlap = []
    for n, M in sets.items():
        for k, v in M.items():
            for x in v:
                for f in ('s', 'text', 'notice', 'sit', 'w'):
                    if x.get(f) and norm(x[f])[:40] in seenP: overlap.append((n, k, x[f][:30]))
        convert(M)
    with open(os.path.join(OUT, 'mock.js'), 'w', encoding='utf8') as o:
        o.write('// N1 실전 모의고사 전용 세트 (연습 유형에는 나오지 않아요). 원본: tools/n1_src/mock*.json\nwindow.N1MOCK=' + json.dumps([{'id': 'N1-' + n, 'title': f'N1 실전 모의고사 {n}회', **M} for n, M in sorted(sets.items())], ensure_ascii=False) + ';\n')
    print('mock sets', {n: {k: len(v) for k, v in M.items()} for n, M in sets.items()}, 'overlap', overlap)
    print('vocab', nv, 'drop(이미 다른 단계)', len(drop), ' '.join(drop))
    print('kanji', nk, 'drop', ''.join(kd)); print('grammar', ng)
    print({k: len(v) for k, v in P.items()})
    if '--words' in sys.argv:
        print('\n'.join(f'{k}={v}' for k, v in sorted(CONV_SEEN.items())))

if __name__ == '__main__': main()
