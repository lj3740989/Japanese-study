#!/usr/bin/env python3
"""레벨별 이야기·일기·생활 대화 → data/stories.js
사용법: python3 tools/story_build.py [--check]
원본: tools/story_src/*.json (배열). 형식은 기사(news_src)와 같고 kind(story|diary|talk), 대화는 문장마다 who 를 넣어요.
글은 모두 직접 새로 쓴 학습용 글이에요.
"""
import os,sys,json,re,glob
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.dirname(HERE)
sys.path.insert(0,HERE)
from news_build import conv
FIX=[('（水{みず}）','（水{すい}）'),('絵{え}まで描{えが}','絵{え}まで描{か}'),('姉{あね}さん','姉{ねえ}さん'),('四{よん}時{じ}','四時{よじ}'),('三{さん}本{ぽん}','三{さん}本{ぼん}'),('三{みっ}日間{かかん}','三日間{みっかかん}'),('運動{うんどう}着{ちゃく}','運動着{うんどうぎ}'),('⟪外{がい}⟫','⟪外{そと}⟫'),('十分{じゅうぶん}で会社','十分{じゅっぷん}で会社'),('三十{さんじゅう}分{ふん}','三十分{さんじゅっぷん}'),('な箱{ばこ}','な箱{はこ}'),('一{いち}曲{きょく}','一曲{いっきょく}'),('一{いち}冊{さつ}','一冊{いっさつ}')]
def cv(s):
    o=conv(s)
    o=re.sub(r'何\{なん\}(を|が|も|か(?!。))',r'何{なに}\1',o)
    for a,b in FIX:o=o.replace(a,b)
    return o
def check(S):
    err=[];ids=set()
    for a in S:
        p=a.get('id','?')
        for k in ['id','lv','kind','t','tk','sents','words','qs']:
            if k not in a:err.append(f'{p}: {k} 없음')
        if p in ids:err.append(f'{p}: id 중복')
        ids.add(p)
        if a.get('lv') not in ('N5','N4','N3','N2','N1'):err.append(f'{p}: lv 오류')
        if a.get('kind') not in ('story','diary','talk'):err.append(f'{p}: kind 오류')
        marked=set()
        for s in a.get('sents',[]):
            if not s.get('jp') or not s.get('ko'):err.append(f'{p}: 문장에 jp/ko 없음')
            if a.get('kind')=='talk' and not s.get('who'):err.append(f'{p}: 대화 문장에 who 없음')
            marked|=set(re.findall(r'⟪(.*?)⟫',s.get('jp','')))
        for w in marked:
            if w not in a.get('words',{}):err.append(f'{p}: ⟪{w}⟫ 뜻 없음')
        for q in a.get('qs',[]):
            o=q.get('o',[])
            if len(o)<3 or len(set(o))!=len(o):err.append(f'{p}: 보기 부족/중복')
        if len(a.get('sents',[]))<5:err.append(f'{p}: 문장 5개 이상')
        if len(a.get('qs',[]))<2:err.append(f'{p}: 문제 2개 이상')
    return err
def main():
    S=[]
    for f in sorted(glob.glob(os.path.join(HERE,'story_src','*.json'))):S+=json.load(open(f,encoding='utf8'))
    err=check(S)
    if err:print('\n'.join(err));sys.exit(1)
    if '--check' in sys.argv:print('OK',len(S));return
    for a in S:
        a['t']=cv(a['t'])
        for s in a['sents']:s['jp']=cv(s['jp'])
        for q in a['qs']:q['q']=cv(q['q']);q['o']=[cv(o) for o in q['o']];q.setdefault('a',0)
    open(os.path.join(ROOT,'data','stories.js'),'w',encoding='utf8').write('// 레벨별 이야기 (tools/story_build.py 로 만들어요)\nwindow.STORIES='+json.dumps(S,ensure_ascii=False)+';\n')
    print('완료',len(S),{lv:sum(1 for a in S if a['lv']==lv) for lv in ('N5','N4','N3','N2')})
if __name__=='__main__':main()
