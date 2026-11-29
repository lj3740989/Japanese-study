# nihongo-step

한국어 화자를 위한 일본어 학습 사이트. 첫 단계: 히라가나 (배우기, 퀴즈, 헷갈리는 글자, 글자표).

## 사용한 자료의 라이선스
- 단어 악센트(피치) 자료 `data/pitch.js` 는 UniDic 2.1.2(국립국어연구소·UniDic 컨소시엄)의 aType 값으로 만들었어요. BSD 라이선스이며 전문은 `data/LICENSE-UNIDIC.txt` 에 있어요. 다시 만들 때는 `python3 tools/pitch_build.py`.

## N1 자료 만들기
- N1 단어·한자·문법·연습 문제의 원문은 `tools/n1_src/` 에 후리가나 없이 들어 있어요 (vocab*.txt, kanji.txt, grammar.py, p1~p5.json).
- `python3 tools/n1_build.py` 를 실행하면 N5~N2와 겹치는 단어·한자를 빼고, 후리가나를 붙여 `data/n1/*.js` 를 만들어요. 자동 읽기가 틀린 말은 이 파일의 `AR.OV` 목록에 표기와 읽기를 추가해서 바로잡아요.
- 문제는 공식 기출을 옮긴 것이 아니라 같은 형식으로 새로 쓴 것이에요.
