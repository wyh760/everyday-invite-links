# everyday-invite-links

유튜브 채널 [@everyday_invite (일상으로의 초대)](https://www.youtube.com/@everyday_invite)의 쿠팡 파트너스 추천템 1~25편을 한눈에 보고 바로 구매할 수 있는 모바일 링크 모음 페이지입니다.

- 배포: Cloudflare Pages — https://everyday-invite-links.pages.dev
- 구성: 정적 HTML/CSS/JS + `products.json` + `images/ep01.jpg ~ ep25.jpg` (200×200 썸네일)

## 새 편(26편, 27편…) 추가하는 법

1. `images/`에 정사각형 썸네일을 `ep26.jpg`(200×200, JPG)로 올립니다.
2. `products.json`의 `products` 배열 맨 끝에 한 항목을 추가합니다.

```json
{
  "episode": 26,
  "name": "상품명, 옵션",
  "price": 9900,
  "short_url": "https://link.coupang.com/a/xxxxxxx",
  "image": "images/ep26.jpg"
}
```

3. `updated_at`을 바꾸고 커밋·푸시하면 Cloudflare Pages가 자동으로 다시 배포합니다.

## 주의

- `short_url`은 쿠팡 파트너스 단축 링크(`https://link.coupang.com/a/...`)를 넣습니다.
- 페이지 안 공정위 문구(`이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.`)는 `products.json`의 `disclosure` 값과 `index.html`에 들어 있습니다. 지우지 마세요.
- 가격은 등록 시점 기준이며 실제 판매가는 쿠팡에서 바뀔 수 있습니다.
