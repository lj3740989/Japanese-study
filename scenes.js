// 회화 삽화와 등장인물: 장소 그림(SVG)과 상대 캐릭터 프로필. 모두 직접 그린 단순한 도형 그림이에요.
{
const S=(w,h,inner,cls='')=>`<svg class="scene ${cls}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" role="img" preserveAspectRatio="xMidYMid slice">${inner}</svg>`;
const R=(x,y,w,h,f,rx=0,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${extra}/>`;
const C=(x,y,r,f,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${extra}/>`;
const T=(x,y,s,txt,f='#3b3b3b',w=700)=>`<text x="${x}" y="${y}" font-size="${s}" font-weight="${w}" fill="${f}" text-anchor="middle" font-family="'Noto Sans JP',sans-serif">${txt}</text>`;
const L=(x1,y1,x2,y2,c,w=3)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const floor=(c1,c2)=>R(0,0,640,240,c1)+R(0,180,640,60,c2);
const win=(x,y,w,h)=>R(x,y,w,h,'#cfe8f5',4,'stroke="#fff" stroke-width="6"')+L(x+w/2,y,x+w/2,y+h,'#fff',4)+L(x,y+h/2,x+w,y+h/2,'#fff',4);
const shelf=(x,y,cols)=>{let s=R(x,y,150,120,'#e9dcc8',4);for(let r=0;r<3;r++){s+=R(x,y+38+r*40,150,5,'#b99b74');for(let i=0;i<5;i++)s+=R(x+8+i*28,y+12+r*40,20,26,cols[(i+r)%cols.length],3)}return s};
const table=(x,y,c='#b98a5e')=>R(x,y,110,10,c,3)+R(x+10,y+10,8,40,c)+R(x+92,y+10,8,40,c);
const chair=(x,y,c='#8a6a4a')=>R(x,y,8,46,c)+R(x,y+24,30,7,c)+R(x+24,y+31,6,22,c)+R(x,y+31,6,22,c);
const plant=(x,y)=>R(x-12,y,24,26,'#c9774f',4)+C(x,y-10,16,'#6aa86a')+C(x-12,y-2,11,'#7bbf78')+C(x+12,y-2,11,'#5d9b5d');
const SC={
konbini:{ko:'편의점',jp:'コンビニ',d:()=>floor('#f6f3ea','#dcd6c8')+R(0,0,640,26,'#4fa37a')+R(0,26,640,8,'#f0c24b')+shelf(30,50,['#e86b5c','#5b8fd6','#f2c14e','#6cbf84','#b07cd6'])+shelf(200,50,['#f29b4b','#62b3c9','#e86b5c','#9bc95b','#f2c14e'])+R(400,110,210,70,'#d8d2c4',6)+R(400,104,210,10,'#b9b2a2',4)+R(520,72,60,36,'#4a4a4a',5)+R(526,78,48,22,'#8fd3b0',3)+R(430,90,50,16,'#f2c14e',3)+T(455,103,11,'お弁当','#5a4a1a')},
restaurant:{ko:'식당',jp:'食堂',d:()=>floor('#f4ead9','#cdb79a')+R(0,0,640,60,'#7a4b2f')+[0,1,2,3,4].map(i=>R(140+i*72,60,64,58,'#2f4f7a',2)).join('')+T(320,96,22,'食','#fff')+table(90,140)+chair(60,128)+chair(206,128)+C(130,134,12,'#fff','stroke="#ddd"')+C(165,134,12,'#fff','stroke="#ddd"')+table(430,140)+chair(400,128)+chair(546,128)+C(470,134,12,'#fff','stroke="#ddd"')+R(500,124,8,16,'#e86b5c',2)+plant(605,150)},
cafe:{ko:'카페',jp:'カフェ',d:()=>floor('#efe6dc','#b58d6b')+R(40,30,170,96,'#2f3b34',6)+T(125,58,14,'MENU','#f6efe2')+L(60,72,190,72,'#f6efe2',2)+L(60,90,170,90,'#f6efe2',2)+L(60,108,180,108,'#f6efe2',2)+R(260,120,350,60,'#8b5e3c',6)+R(260,112,350,12,'#6e4a2f',4)+R(300,74,46,38,'#d9d9d9',6)+R(310,62,26,14,'#9a9a9a',3)+[0,1,2].map(i=>R(400+i*40,92,26,20,'#fff',4,'stroke="#ccc"')+`<path d="M${426+i*40} 96 q8 6 0 12" stroke="#ccc" stroke-width="3" fill="none"/>`).join('')+plant(560,104)+win(470,26,140,60)},
station:{ko:'역',jp:'駅',d:()=>R(0,0,640,240,'#dfe9f1')+R(0,150,640,90,'#a9a9a9')+R(0,150,640,8,'#f2c14e')+R(60,62,420,84,'#e8eef2',14,'stroke="#7b8a96" stroke-width="4"')+R(60,104,420,12,'#3f7fbf')+[0,1,2,3,4].map(i=>R(84+i*78,74,56,26,'#9cc6e6',4)).join('')+R(520,30,96,40,'#2d5f8f',6)+T(568,57,17,'1番線','#fff')+C(568,110,22,'#fff','stroke="#555" stroke-width="3"')+L(568,110,568,96,'#555',3)+L(568,110,578,114,'#555',3)+L(568,132,568,150,'#777',4)},
school:{ko:'교실',jp:'教室',d:()=>floor('#f3efe4','#c9b48f')+R(120,24,400,110,'#2f5d46',6,'stroke="#a07a4e" stroke-width="8"')+T(320,70,22,'あいうえお','#f4f1e6',500)+T(320,104,18,'日本語','#f4f1e6',500)+R(140,136,80,6,'#a07a4e')+[0,1,2].map(i=>table(70+i*190,175,'#c9a46e')).join('')+win(560,30,64,90)},
office:{ko:'사무실',jp:'オフィス',d:()=>floor('#eef0f2','#b9bec4')+win(30,24,190,110)+[0,1,2].map(i=>R(44+i*58,70,40,60,'#9eb3c6',2)).join('')+[0,1].map(i=>R(270+i*180,136,150,10,'#7d8a96',3)+R(310+i*180,96,70,44,'#3d4752',4)+R(316+i*180,102,58,30,'#8fc1e6',2)+R(335+i*180,140,20,4,'#3d4752')).join('')+plant(600,150)},
meeting:{ko:'회의실',jp:'会議室',d:()=>floor('#f1f1ee','#c2c6c9')+R(150,20,340,100,'#fff',6,'stroke="#9aa3ab" stroke-width="5"')+L(190,96,250,70,'#5b8fd6',5)+L(250,70,310,84,'#5b8fd6',5)+L(310,84,370,48,'#5b8fd6',5)+R(390,70,24,30,'#f29b4b')+R(420,56,24,44,'#f29b4b')+R(450,40,24,60,'#f29b4b')+R(90,150,460,16,'#8a6a4a',6)+[0,1,2,3].map(i=>C(150+i*110,140,14,'#6b7a86')).join('')},
hospital:{ko:'병원',jp:'病院',d:()=>floor('#eef6f6','#bcd3d3')+R(60,30,150,40,'#4fa3a3',6)+T(135,58,20,'受付','#fff')+R(40,110,260,70,'#dfeeee',6,'stroke="#9cc3c3" stroke-width="3"')+R(40,104,260,10,'#9cc3c3',4)+R(200,80,40,24,'#fff',3,'stroke="#9cc3c3"')+[0,1,2,3].map(i=>chair(360+i*60,128,'#6aa3c9')).join('')+plant(600,150)+C(560,50,18,'#fff','stroke="#4fa3a3" stroke-width="4"')+R(552,42,16,16,'#4fa3a3',2)},
hotel:{ko:'호텔',jp:'ホテル',d:()=>floor('#f6efe3','#b9a27c')+R(0,0,640,50,'#5b3e2b')+R(120,0,6,40,'#d9b56a')+C(123,46,10,'#f6e3a8')+R(510,0,6,40,'#d9b56a')+C(513,46,10,'#f6e3a8')+R(170,100,300,80,'#7a5a3e',6)+R(170,94,300,10,'#d9b56a',3)+T(320,80,20,'FRONT','#7a5a3e')+`<path d="M400 94 a14 14 0 0 1 28 0 z" fill="#d9b56a"/>`+R(410,82,8,4,'#d9b56a')+R(230,82,36,12,'#fff',2)+plant(60,150)+plant(585,150)},
street:{ko:'거리',jp:'町',d:()=>R(0,0,640,240,'#dcecf6')+R(0,170,640,70,'#9da3a8')+R(0,166,640,8,'#e5e5e5')+[0,1,2].map(i=>R(40+i*150,70,110,96,['#f3d9b1','#e7c1a8','#d9e3c7'][i],2)+`<path d="M${30+i*150} 74 L${95+i*150} 30 L${160+i*150} 74 z" fill="${['#c9774f','#7a5a8f','#4f7a5a'][i]}"/>`+R(80+i*150,120,28,46,'#8a6a4a',2)+R(54+i*150,90,22,22,'#cfe8f5',2)).join('')+R(520,110,30,56,'#d84a3a',6)+R(514,104,42,14,'#d84a3a',6)+R(526,124,18,4,'#333')+L(600,60,600,170,'#666',5)+R(586,60,28,20,'#3f7fbf',3)+L(30,205,90,205,'#fff',4)+L(150,205,210,205,'#fff',4)+L(270,205,330,205,'#fff',4)+L(390,205,450,205,'#fff',4)},
home:{ko:'집 앞',jp:'家の前',d:()=>R(0,0,640,240,'#e3f0f7')+R(0,180,640,60,'#a8c98a')+R(170,60,300,120,'#f4e3c9',2)+`<path d="M150 66 L320 10 L490 66 z" fill="#b0553a"/>`+R(295,110,50,70,'#7a5233',3)+C(335,146,3,'#e8c36a')+win(200,90,70,50)+win(370,90,70,50)+R(120,150,8,30,'#8a6a4a')+R(108,140,32,12,'#4f7a5a',3)+plant(520,170)+C(80,40,22,'#f6d36b')},
phone:{ko:'전화',jp:'電話',d:()=>floor('#eef1f7','#c9ccd6')+R(250,40,140,190,'#2f3540',22)+R(262,58,116,150,'#9fd0f0',8)+C(320,100,18,'#fff')+R(296,128,48,8,'#fff',4)+R(286,146,68,8,'#fff',4)+[0,1,2].map(i=>`<path d="M${410+i*22} ${90-i*10} q${18+i*6} ${30+i*10} 0 ${60+i*20}" stroke="#5b8fd6" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('')+[0,1,2].map(i=>`<path d="M${230-i*22} ${90-i*10} q-${18+i*6} ${30+i*10} 0 ${60+i*20}" stroke="#5b8fd6" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('')},
shop:{ko:'옷가게',jp:'洋服店',d:()=>floor('#f7eef0','#d6c3c7')+L(40,50,300,50,'#8a8a8a',5)+[0,1,2,3,4].map(i=>`<path d="M${60+i*50} 50 l-18 16 v52 h36 v-52 z" fill="${['#e86b5c','#5b8fd6','#f2c14e','#6cbf84','#b07cd6'][i]}"/>`).join('')+R(360,30,90,150,'#dfe9ef',8,'stroke="#b0a8a8" stroke-width="6"')+R(480,120,130,60,'#c9a0a8',6)+R(480,114,130,10,'#a87f88',4)+R(520,90,50,26,'#fff',4,'stroke="#ccc"')},
park:{ko:'공원',jp:'公園',d:()=>R(0,0,640,240,'#dff0fa')+R(0,165,640,75,'#9fd08a')+C(100,90,50,'#7bbf78')+C(70,110,36,'#6aa86a')+C(135,112,36,'#5d9b5d')+R(92,120,16,50,'#8a6a4a')+C(540,80,44,'#7bbf78')+C(515,100,30,'#6aa86a')+R(532,110,14,58,'#8a6a4a')+R(250,140,150,10,'#b9875a',3)+R(250,122,150,8,'#b9875a',3)+R(262,150,8,22,'#7a5a3e')+R(380,150,8,22,'#7a5a3e')+C(600,40,22,'#f6d36b')+`<path d="M0 200 q160 -20 320 0 t320 0 v40 h-640z" fill="#e8d8b0"/>`},
};
// 상황 → 장면 고르기 (명시된 scene 이 없으면 상황 설명으로 추측)
const RULES=[[/전화/,'phone'],[/편의점/,'konbini'],[/카페/,'cafe'],[/라멘|카레|식당|레스토랑/,'restaurant'],[/역무원|역에서|전철/,'station'],[/병원|진료/,'hospital'],[/호텔|프런트/,'hotel'],[/회의|발표회/,'meeting'],[/면접|회사|과장|상사|거래처|사원/,'office'],[/교실|학교|선생님/,'school'],[/옷|셔츠|교환|가게/,'shop'],[/길|우체국|동네/,'street'],[/이웃|집을/,'home'],[/친구|주말|영화/,'park']];
function sceneOf(c){if(c.scene&&SC[c.scene])return c.scene;const s=(c.sit||'')+' '+(c.t||'')+' '+(c.npc||'');for(const[re,k]of RULES)if(re.test(s))return k;return 'street'}

// ---------- 등장인물 ----------
// reg: 상대가 나에게 쓰는 말투 / my: 내가 상대에게 쓰는 말투
const CAST={
teacher_f:{n:'田中 ゆみ',r:'たなか ゆみ',ko:'일본어 선생님',age:'40대',reg:'polite',my:'polite',bio:'학생들에게 늘 천천히, 또박또박 말해 줘요. 정중체(です・ます)로 말해요.',look:{skin:'#f1c9a5',hair:'#4a3426',hs:2,shirt:'#7aa3c9',acc:'glasses'}},
teacher_m:{n:'山本 たかし',r:'やまもと たかし',ko:'선생님',age:'50대',reg:'polite',my:'polite',bio:'조금 엄하지만 친절해요. 학생에게는 정중체로 말해요.',look:{skin:'#e9bf98',hair:'#555',hs:0,shirt:'#6b7a86',acc:'tie'}},
clerk_m:{n:'鈴木 けん',r:'すずき けん',ko:'편의점 점원',age:'20대',reg:'keigo',my:'polite',bio:'아르바이트 2년 차. 손님에게는 접객 경어(～でございます・～ますか)를 써요.',look:{skin:'#f3cfae',hair:'#2b2b2b',hs:1,shirt:'#4fa37a',acc:'apron'}},
clerk_f:{n:'佐藤 あや',r:'さとう あや',ko:'점원',age:'20대',reg:'keigo',my:'polite',bio:'밝게 손님을 맞아요. 손님에게는 경어, 손님은 점원에게 보통 정중체로 말해요.',look:{skin:'#f6d2b6',hair:'#6b4430',hs:3,shirt:'#e88a7a',acc:'apron'}},
station:{n:'木村 なお',r:'きむら なお',ko:'역무원',age:'30대',reg:'keigo',my:'polite',bio:'안내할 때는 정중한 경어를 써요. 모르는 것은 편하게 물어보면 돼요.',look:{skin:'#efc6a2',hair:'#2b2b2b',hs:4,shirt:'#2d5f8f',acc:'cap'}},
friend_f:{n:'ゆい',r:'ゆい',ko:'친구',age:'20대',reg:'casual',my:'casual',bio:'대학 친구예요. 친한 사이라서 서로 반말(보통체)로 말해요.',look:{skin:'#f6d6bc',hair:'#3a2a22',hs:3,shirt:'#f2c14e'}},
friend_m:{n:'けんた',r:'けんた',ko:'친구',age:'20대',reg:'casual',my:'casual',bio:'같은 동아리 친구예요. 친구끼리는 반말로 말해요.',look:{skin:'#eec29c',hair:'#4a3426',hs:1,shirt:'#5b8fd6'}},
neighbor:{n:'大野 さん',r:'おおの さん',ko:'이웃 아저씨',age:'60대',reg:'polite',my:'polite',bio:'아침마다 산책하는 이웃이에요. 인사는 정중하게 하는 게 좋아요.',look:{skin:'#e6b892',hair:'#bdbdbd',hs:0,shirt:'#8a6a4a',acc:'glasses'}},
passer:{n:'通りの人',r:'とおりのひと',ko:'지나가는 사람',age:'30대',reg:'polite',my:'polite',bio:'처음 보는 사람이에요. 모르는 사람에게는 정중체로 말해요.',look:{skin:'#f0c8a6',hair:'#3a2a22',hs:0,shirt:'#9bc95b'}},
hotel:{n:'森 まい',r:'もり まい',ko:'호텔 프런트 직원',age:'20대',reg:'keigo',my:'polite',bio:'호텔 직원은 손님에게 가장 정중한 경어를 써요. 손님은 정중체로 충분해요.',look:{skin:'#f6d6bc',hair:'#2b2b2b',hs:4,shirt:'#7a5a3e',acc:'scarf'}},
staff_f:{n:'井上 さき',r:'いのうえ さき',ko:'직원',age:'30대',reg:'keigo',my:'polite',bio:'손님을 응대하는 직원이에요. 경어로 안내해 줘요.',look:{skin:'#f1c9a5',hair:'#6b4430',hs:2,shirt:'#62b3c9',acc:'scarf'}},
doctor:{n:'石川 先生',r:'いしかわ せんせい',ko:'의사·접수',age:'40대',reg:'polite',my:'polite',bio:'환자에게 친절하게 설명해요. 증상은 정중체로 차분히 말하면 돼요.',look:{skin:'#efc6a2',hair:'#3a2a22',hs:2,shirt:'#ffffff',acc:'steth'}},
manager:{n:'中村 店長',r:'なかむら てんちょう',ko:'점장',age:'40대',reg:'polite',my:'keigo',bio:'면접에서는 점장도 정중체로 말해요. 지원자는 겸양어(～と申します・伺います)를 섞어 써요.',look:{skin:'#e9bf98',hair:'#2b2b2b',hs:0,shirt:'#8b5e3c',acc:'apron'}},
interviewer:{n:'高橋 部長',r:'たかはし ぶちょう',ko:'면접관',age:'50대',reg:'polite',my:'keigo',bio:'면접관은 정중체로 질문해요. 지원자는 존경어·겸양어를 제대로 써야 해요.',look:{skin:'#e6b892',hair:'#777',hs:0,shirt:'#3d4752',acc:'tie'}},
boss:{n:'松本 課長',r:'まつもと かちょう',ko:'과장(상사)',age:'40대',reg:'casual',my:'keigo',bio:'상사는 부하에게 반말을 섞어 말하기도 해요. 부하는 상사에게 경어를 써요.',look:{skin:'#efc6a2',hair:'#2b2b2b',hs:1,shirt:'#4a5866',acc:'tie'}},
colleague:{n:'小林 えり',r:'こばやし えり',ko:'동료',age:'30대',reg:'polite',my:'polite',bio:'같은 팀 동료예요. 회의에서는 정중체로 말해요.',look:{skin:'#f6d2b6',hair:'#4a3426',hs:3,shirt:'#b07cd6'}},
client:{n:'渡辺 みき',r:'わたなべ みき',ko:'거래처 직원',age:'30대',reg:'keigo',my:'keigo',bio:'다른 회사 사람과는 서로 경어로 말해요. 자기 회사 사람은 낮춰 말해요.',look:{skin:'#f1c9a5',hair:'#2b2b2b',hs:4,shirt:'#5b8fd6',acc:'scarf'}},
};
const CR=[[/거래처|상사 직원/,'client'],[/선생님/,'teacher'],[/점장/,'manager'],[/면접관/,'interviewer'],[/과장|부장|상사$/,'boss'],[/동료/,'colleague'],[/역무원/,'station'],[/이웃/,'neighbor'],[/지나가는/,'passer'],[/호텔|프런트/,'hotel'],[/의사/,'doctor'],[/친구/,'friend'],[/점원/,'clerk'],[/직원|택배|접수/,'staff_f']];
function castOf(c){if(c.cast&&CAST[c.cast])return c.cast;const n=c.npc||'',g=c.v==='M'?'m':'f';
  for(const[re,k]of CR)if(re.test(n))return(k==='teacher'||k==='friend'||k==='clerk')?k+'_'+g:k;
  return 'passer'}
// 얼굴 그림
function avatar(k,size=88){const p=CAST[k];if(!p)return'';const l=p.look;const hs=[
  `<path d="M24 47 q-3 -33 26 -33 q29 0 26 33 q-3 -12 -10 -17 q-12 7 -38 12z" fill="${l.hair}"/>`,
  `<path d="M20 44 q2 -30 30 -30 q30 0 30 30 q-10 -14 -30 -14 q-20 0 -30 14z" fill="${l.hair}"/>`,
  `<path d="M18 62 q-4 -48 32 -48 q36 0 32 48 l-8 0 q2 -22 -6 -28 q-18 8 -36 0 q-8 6 -6 28z" fill="${l.hair}"/>`,
  `<path d="M16 70 q-6 -56 34 -56 q40 0 34 56 l-10 4 q4 -30 -6 -36 q-18 10 -36 0 q-10 6 -6 36z" fill="${l.hair}"/>`,
  `<path d="M20 46 q0 -32 30 -32 q30 0 30 32 q-8 -10 -30 -10 q-22 0 -30 10z" fill="${l.hair}"/>${C(50,20,9,l.hair)}`][l.hs||0];
  const acc={glasses:`<circle cx="40" cy="50" r="7" fill="none" stroke="#333" stroke-width="2.5"/><circle cx="60" cy="50" r="7" fill="none" stroke="#333" stroke-width="2.5"/>${L(47,50,53,50,'#333',2.5)}`,
    tie:`<path d="M50 80 l-5 6 l5 14 l5 -14z" fill="#c0392b"/>`,apron:`<path d="M34 84 h32 v16 h-32z" fill="#fff" opacity=".85"/>`,
    cap:`<path d="M24 34 q26 -22 52 0 v6 h-52z" fill="#1f3f60"/>${R(46,24,8,6,'#f2c14e',2)}`,scarf:`<path d="M36 78 q14 10 28 0 l-4 8 q-10 6 -20 0z" fill="#f2c14e"/>`,
    steth:`<path d="M38 80 q0 14 12 14 q12 0 12 -14" stroke="#555" stroke-width="2.5" fill="none"/>${C(50,96,3,'#555')}`}[l.acc]||'';
  return`<svg class="avatar" viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="${p.ko}"><defs><clipPath id="avc"><circle cx="50" cy="50" r="50"/></clipPath></defs><g clip-path="url(#avc)"><circle cx="50" cy="50" r="50" fill="#eef3f7"/>${`<path d="M14 104 q6 -28 36 -28 q30 0 36 28z" fill="${l.shirt}"/>`}${R(44,66,12,12,l.skin)}<ellipse cx="50" cy="48" rx="24" ry="27" fill="${l.skin}"/>${hs}${C(41,50,2.6,'#2b2b2b')}${C(59,50,2.6,'#2b2b2b')}<path d="M43 61 q7 5 14 0" stroke="#a0524a" stroke-width="2.5" fill="none" stroke-linecap="round"/>${C(36,58,3.5,'#f4a7a0',`opacity=".5"`)}${C(64,58,3.5,'#f4a7a0','opacity=".5"')}${acc}</g></svg>`}
const REG={casual:['반말','친구·가족처럼 가까운 사이'],polite:['정중체','です・ます. 처음 만난 사람·동료·선생님'],keigo:['경어','존경어·겸양어. 손님·윗사람·거래처']};
function sceneSvg(k){const s=SC[k]||SC.street;return S(640,240,s.d())}
window.SCENE={sceneOf,castOf,sceneSvg,avatar,CAST,SC,REG,
  card(c){const sk=sceneOf(c),ck=castOf(c),p=CAST[ck],s=SC[sk];return`<figure class="cvscene">${sceneSvg(sk)}<figcaption>${s.ko} <span class="jp">${s.jp}</span></figcaption></figure>
<div class="cvcast">${avatar(ck)}<div><b class="jp">${p.n}</b> <span class="sub jp">${p.r}</span><br><span class="sub">${p.ko} · ${p.age}</span><p>${p.bio}</p><span class="regb r-${p.reg}">상대 말투: ${REG[p.reg][0]}</span> <span class="regb r-${p.my}">내 말투: ${REG[p.my][0]}</span> <a class="sub" href="#talk">말투 비교 →</a></div></div>`},
  thumb(c){return`<span class="cvthumb">${sceneSvg(sceneOf(c))}</span>`}};
}
