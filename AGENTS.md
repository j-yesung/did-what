## 서비스 도메인

"뭐했지"는 사용자가 연인, 친구 등 함께한 사람과 언제, 어디서, 무엇을 했는지 기록하고, 그 발자취를 홈 대시보드(다가오는 기념일, 다녀온 곳의 대한민국 지도, 1년 전 이맘때, 자주 간 곳)와 기록 타임라인으로 돌아볼 수 있는 개인 기록 서비스다.

단순 여행 기록 앱이 아니라 사람과 장소를 중심으로 추억을 쌓는 관계 기반 라이프로그 앱을 지향한다.

## 커밋 / 브랜치

- `git add`와 `git commit`은 사용자가 명시적으로 요청한 경우에만 수행합니다.
- 푸시와 브랜치 생성/삭제/변경은 사용자가 직접 수행하고, 필요한 경우 명령어나 브랜치명만 추천합니다.
- 별도 요청이 없으면 `git status`, `git diff`, `git log`, `git show` 같은 조회 명령만 사용합니다.
- 커밋 메시지는 <type>: <subject> 형태로 한국어로 작성합니다. type은 feat(기능) | fix(버그) | hotfix(운영 긴급) | refactor(구조 개선) | style(포맷팅) | docs(문서) | chore(빌드·설정·기타) 중 하나.
- 하나의 커밋에는 하나의 목적만 담습니다.

## 명령어 / 검증 정책

- 코드 파일을 생성·수정했으면 `pnpm exec biome check --write src app`을 돌린다. 포맷, import 정렬, Tailwind 클래스 정렬, 안전한 린트 수정이 한 번에 처리된다. `pnpm format`을 따로 돌릴 필요는 없다.
- typecheck, test, build를 언제 돌릴지는 `docs/guides/verification.md`를 따른다. 특히 build는 거기 적힌 경우에만 돌린다.

## 참고 문서

- 코드 작성 시 `docs/guides/convention.md`를 따른다.
- 검증을 언제 돌릴지는 `docs/guides/verification.md`를 따른다.
- 기획과 백로그 문서는 `docs/planning/`에 있다.
