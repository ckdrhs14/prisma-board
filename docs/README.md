# 📚 prismaDB 실습 문서

프론트엔드 개발자가 Prisma + DB + 풀스택 흐름을 익히기 위한 게시판 + 어드민 실습.

---

## 읽는 순서

1. **[00-overview.md](./00-overview.md)** — 무엇을 만들고 무엇을 배우는가
2. **[01-stack-and-conventions.md](./01-stack-and-conventions.md)** — 스택 / 패키지 / 컨벤션
3. **[02-workflow.md](./02-workflow.md)** — ⭐ **시간순 작업 체크리스트** (여기 보면서 진행)
4. **[03-db-schema.md](./03-db-schema.md)** — 테이블 설계 + 관계도
5. **[04-api-spec.md](./04-api-spec.md)** — REST API 명세
6. **[05-run-and-backup.md](./05-run-and-backup.md)** — 실행 / 백업 / 복원

---

## 한 줄 요약

> **Next.js 15 + Prisma + SQLite + Tailwind + shadcn/ui** 로 게시판 1페이지 + 어드민 1페이지.
> DB 는 `prisma/dev.db` 파일 1개. 백업은 파일 복사. 시드 데이터로 언제든 초기화 가능.

---

## 학습 목표 (이 실습이 끝나면 알게 되는 것)

- [ ] Prisma 스키마가 SQL 테이블로 어떻게 변환되는지
- [ ] 1:N, N:1, M:N 관계를 Prisma 로 어떻게 표현하는지
- [ ] 마이그레이션이 무엇이고 왜 필요한지
- [ ] 서버 컴포넌트에서 DB 직접 조회하는 흐름
- [ ] API Route 에서 "인증 → 검증 → DB → 응답" 4단계 패턴
- [ ] 같은 DB 를 어드민 / 일반 사용자 권한으로 다르게 다루는 방법
- [ ] N+1 문제와 `include`/`select` 의 트레이드오프
- [ ] 비밀번호 해시 / 세션 / 권한 검사의 기본기

각 항목은 [02-workflow.md](./02-workflow.md) 의 어떤 Phase 에서 학습하는지 표시되어 있음.
