# 동대문구 관공서 라우트 인덱스 웹 페이지 제작

## 1. 목표
서울시 동대문구 구청·보건소·구의회·동주민센터·유관기관의 공식 홈페이지 링크를
한 페이지에 모은 "라우트 인덱스(링크 허브)" 웹 페이지를 만든다.
구민이 원하는 기관을 3초 안에 찾아 이동할 수 있어야 한다.

## 2. 기술 조건
- 순수 HTML + CSS + Vanilla JavaScript (프레임워크·빌드 도구·CDN 없음)
- 파일 구성: `index.html`, `style.css`, `app.js`, `routes.js`
- 링크 데이터는 `routes.js` 안에 `const ROUTES = [...]` 배열로 둔다.
  (JSON fetch를 쓰지 않는다 → 파일을 더블클릭해서 file:// 로 열어도 동작해야 함)
- 외부 라이브러리·웹폰트 없이 시스템 폰트 사용
  (`"Pretendard", "Malgun Gothic", "Apple SD Gothic Neo", sans-serif`)

## 3. 데이터 구조
각 항목은 아래 형식을 따른다.
```js
{
  id: "health",               // 고유 키 (영문 kebab-case)
  name: "동대문구 보건소",     // 표시 이름
  category: "core",           // core | dong | family | agency
  url: "https://www.ddm.go.kr/health/index.do",
  desc: "진료·검진·보건증 등", // 한 줄 설명 (20자 이내)
  tags: ["보건", "건강", "검진"], // 검색용 키워드
  verified: true              // false면 카드에 "주소 확인 필요" 배지 표시
}
```

## 4. 카테고리와 초기 데이터 (아래 URL을 그대로 사용)

### core — 대표 기관
| 이름 | URL |
|---|---|
| 동대문구청 | https://www.ddm.go.kr |
| 동대문구 보건소 | https://www.ddm.go.kr/health/index.do |
| 동대문구의회 | http://council.ddm.go.kr/ |
| 문화관광 | https://www.ddm.go.kr/tour/index.do |
| 예약포털 | https://www.ddm.go.kr/reserve/index.do |

### dong — 동주민센터 (14개 동, 가나다순 정렬 금지·아래 순서 유지)
| 이름 | URL |
|---|---|
| 신설동 | https://www.ddm.go.kr/www/dongStoryView.do?key=3881&dongCode=dongCode15 |
| 용두동 | https://www.ddm.go.kr/www/dongStoryView.do?key=336&dongCode=dongCode03 |
| 제기동 | https://www.ddm.go.kr/www/dongStoryView.do?key=416&dongCode=dongCode08 |
| 전농1동 | https://www.ddm.go.kr/www/dongStoryView.do?key=432&dongCode=dongCode09 |
| 전농2동 | https://www.ddm.go.kr/www/sub.do?key=448 |
| 답십리1동 | https://www.ddm.go.kr/www/sub.do?key=304 |
| 답십리2동 | https://www.ddm.go.kr/www/sub.do?key=320 |
| 장안1동 | https://www.ddm.go.kr/www/sub.do?key=384 |
| 장안2동 | https://www.ddm.go.kr/www/sub.do?key=400 |
| 청량리동 | https://www.ddm.go.kr/www/sub.do?key=464 |
| 회기동 | https://www.ddm.go.kr/www/sub.do?key=480 |
| 휘경1동 | https://www.ddm.go.kr/www/sub.do?key=496 |
| 휘경2동 | https://www.ddm.go.kr/www/sub.do?key=512 |
| 이문1동 | https://www.ddm.go.kr/www/sub.do?key=352 |
| 이문2동 | https://www.ddm.go.kr/www/sub.do?key=368 |

### family — 구 운영 서비스
| 이름 | URL |
|---|---|
| 평생학습관 | https://www.ddm.go.kr/lll/index.do |
| 교육지원센터 | https://www.ddm.go.kr/jinhak/index.do |
| 자원봉사센터 | http://ddm.seoulvc.kr/front |
| 자치법규 | http://www.elis.go.kr/newlaib/laibLaws/h1126/laws.jsp?regionId=11230 |
| 데이터플랫폼 | https://www.ddm.go.kr/ddmmap/index.do |
| 동대문구 기억여행 | http://memory.ddm.go.kr/ |
| 주정차서비스 | https://cartax.seoul.go.kr/cartax/main/main.do |
| 선농단역사문화관 | https://www.ddmsnd.or.kr/ |
| 동대문가족만남의광장 | https://www.ddm.go.kr/ob/index.do |
| 아동친화도시 | https://www.ddm.go.kr/cfc/index.do |
| 대형폐기물 배출신고 | https://www.yeogiro24.co.kr |
| 일자리센터 | https://job.seoul.go.kr/hmpg/main/main.do |
| 복지누리넷 | https://nurinet.ddm.go.kr |
| ESG경제지원센터 | https://www.ddm.go.kr/esg/index.do |
| 어린이·사회복지급식관리지원센터 | https://dietary4u.mfds.go.kr/ddm/ |

### agency — 유관기관
| 이름 | URL |
|---|---|
| 시설관리공단 | http://www.dfmc.kr/ |
| 동대문문화재단 | https://ddmac.or.kr/ |
| 동대문도서관(교육청) | https://ddmlib.sen.go.kr/ddmlib/index.do |
| 동대문구립도서관 | https://www.l4d.or.kr/intro/index.do |
| 진로직업체험센터(와락) | https://www.ddmwarak.com |
| 동대문교육복지센터 | http://www.ddmeducenter.net/ |
| 서울풍물시장 | http://www.pungmul.or.kr/ |
| 동대문문화원 | http://dongdaemun.kccf.or.kr/ |
| 동대문청소년수련원 | http://www.ddmy.or.kr/ |
| 동대문구체육회 | http://www.ddm7330.co.kr (verified: false) |
| 동대문구가족센터 | https://ddmhfc.familynet.or.kr/center/index.do |
| 치매안심센터 | https://dongdaemun.seouldementia.or.kr/Default.asp |
| 보육정보센터 | https://www.ddmccic.or.kr/new/main/ |
| 동대문구선거관리위원회 | https://su.nec.go.kr/su/main/contents.do?guSiGunId=dd&menuNo=200088 |
| 추모의집(예은추모공원) | http://www.yeaeunpark.com/ |
| 한의약박물관 | http://museum.ddm.go.kr/ |
| 구립청소년오케스트라 | http://www.ddmorc.com |
| 서울한방진흥센터 | http://kmedi.ddm.go.kr |
| 패션봉제지원센터 | http://ddmsfcenter.com |
| 서울약령시 | http://www.seoulyak.com |
| 동대문구사회복지협의회 | http://www.dcsw.or.kr |
| 답십리영화미디어아트센터 | http://dsnfilmart.or.kr |
| 청풍유스호스텔(휴양시설) | http://chpungyh.co.kr/ |
| 동대문50플러스센터 | https://www.50plus.or.kr/ddc/index.do |

- `desc`와 `tags`는 기관 성격에 맞게 네가 채우되, 사실이 불확실한 설명은 쓰지 말고 비워 둔다.

## 5. 화면 구성
1. **헤더**: 제목 "동대문구 관공서 바로가기", 부제 "구청·동주민센터·유관기관 공식 홈페이지 모음"
2. **검색창**: 이름·설명·태그를 실시간 필터링 (초성 검색 지원: "ㅂㄱㅅ" → 보건소)
3. **카테고리 탭**: 전체 / 대표기관 / 동주민센터 / 구 운영 서비스 / 유관기관 (각 탭에 개수 표시)
4. **즐겨찾기 섹션**: 카드의 ☆ 버튼으로 추가, `localStorage` 저장(try/catch로 감싸기), 맨 위에 고정 표시
5. **카드 그리드**: 이름, 설명, 도메인(호스트명만), 바로가기 버튼
   - 동주민센터는 작은 칩(chip) 버튼 14개를 한 줄씩 나열하는 컴팩트 레이아웃
6. **푸터**: "이 페이지는 개인이 만든 비공식 링크 모음입니다. 정확한 정보는 각 기관 공식 홈페이지에서 확인하세요." + 데이터 최종 점검일(2026-12-16)

## 6. 동작 규칙
- 모든 외부 링크: `target="_blank" rel="noopener noreferrer"`
- `http://` 링크는 카드에 작은 "보안연결 아님" 표시
- `verified: false` 항목은 "주소 확인 필요" 배지
- 검색 결과 0건이면 "검색 결과가 없습니다" + 동대문구청 메인 링크 안내
- 키보드 단축키: `/` 누르면 검색창 포커스, `Esc`로 검색어 지우기
- URL 해시로 탭 상태 유지 (`#dong`, `#agency` 등) → 공유 시 해당 탭으로 열림

## 7. 디자인
- 깔끔한 공공 서비스 톤, 흰 배경 + 포인트 컬러 1개(짙은 청록 #0F766E 계열)
- **동대문구 로고·CI·휘장·캐릭터는 사용하지 않는다** (공식 사이트로 오인 방지)
- 반응형: 모바일 1열 / 태블릿 2열 / 데스크톱 3~4열
- 다크 모드: `prefers-color-scheme` 대응

## 8. 접근성 (KWCAG 2.2 기준 준수)
- 시맨틱 태그(header, nav, main, footer), 탭은 `role="tablist"` 구조
- 모든 버튼·링크 키보드 접근 가능, 포커스 링 표시
- 명도 대비 4.5:1 이상, "새 창 열림"을 `aria-label`로 안내
- 본문 바로가기(skip link) 제공

## 9. 산출물
- 위 4개 파일 전체 코드
- 마지막에 `README.md`: 실행 방법(파일 더블클릭 / VS Code Live Server), 링크 추가 방법(routes.js 편집 예시)