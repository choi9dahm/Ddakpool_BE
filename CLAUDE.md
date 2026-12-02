@AGENTS.md

# BE 설계 규칙

제품 워크플로우는 상위 저장소의 `../CLAUDE.md` 와
`../docs/workflow/RULES.md` 를 따른다. 이 파일은 BE Plan을 쓸 때의
설계 제약만 담는다.

## 스택 사실
- Fastify + TypeScript. 진입점 `src/index.ts`.
- 레이어: `src/routes` → `src/services` → `src/db`.
  공통 코드는 `src/lib`, 인증·검증은 `src/middleware`.
- 라우트: `auth`, `folders`, `guest`, `jobs`, `profile`.
- DB·인증: Supabase (`@supabase/supabase-js`). 마이그레이션은
  `supabase/`.
- 공고 파싱: `src/services/parser` (cheerio, playwright),
  LLM 보정은 `src/services/llm`.
- 스키마 검증: `zod`. 분석: `posthog-node`.
- 배포: Render (`render.yaml`).

## Plan을 쓸 때
- 새 엔드포인트는 `../docs/contracts/PRD-<NNN>.openapi.yaml` 에 먼저
  정의하고, Plan은 그 operation 을 가리킨다. 계약 없이 엔드포인트를
  추가하는 단계를 쓰지 않는다.
- 레이어 경계를 넘지 않게 단계를 나눈다. 라우트에 비즈니스 로직을
  넣는 설계를 하지 않는다.
- 요청·응답 zod 스키마를 어디에 둘지 단계에 적는다.
- 스키마 변경이 필요하면 `supabase/` 마이그레이션을 별도 단계로 두고,
  기존 데이터 처리 방법(기본값, 백필, NULL 허용)을 함께 적는다.
- 파괴적 변경(컬럼·테이블 삭제, 타입 축소)은 단계에 **[승인 필요]** 를
  붙인다.
- 인증 범위를 단계마다 적는다. 로그인 사용자 / 게스트(`guest.routes`) /
  공개 중 무엇인지 명시한다.
- 외부 호출(파싱 대상 사이트, LLM)이 있으면 타임아웃, 실패 시 동작,
  재시도 여부를 적는다. 셋 다 없으면 Plan이 아직 안 끝난 것이다.
- FE와 함께 가는 PRD면 BE를 먼저 끝내도록 `index.plan.md` 순서를 짠다.

## 검증 방법
자동 테스트 러너가 없다. Plan의 검증 단계는 다음 중에서 고른다.

- `npm run build` (타입 오류 포함)
- `src/services/__checks__/*.check.ts` 형식의 실행 가능한 체크 추가
  (예: `manualAdd.check.ts`)
- `npx tsx scripts/test-parse.ts` 등 기존 스크립트
- `npm run dev` 후 실제 요청으로 확인 — 엔드포인트와 입력을 적는다.
