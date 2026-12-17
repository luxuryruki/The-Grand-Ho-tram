import type { Localized } from "./hotels/types";

// 리조트 부대시설. 운영사 공식 사이트(thegrandhotram.com)의 안내를 2026년 12월에 확인해 옮긴 것입니다.
// 스크린 골프는 운영자가 알려 준 정보입니다(사진은 받으면 추가). 카지노는 src/data/casino.ts를 씁니다.
// 사진(public/facilities)은 같은 공식 사이트에서 2026년 12월에 가져왔습니다.

export type Facility = { name: Localized; place: Localized; hours: Localized; kind?: Localized; image?: string };
export type FacilitySection = { id: string; title: Localized; description: Localized; items: Facility[] };

export const FACILITY_SECTIONS: FacilitySection[] = [
  {
    id: "dining",
    title: { ko: "레스토랑 & 바", en: "Restaurants & bars" },
    description: { ko: "호텔 타워와 골프장, 해변 곳곳에 식사와 음료를 즐길 곳이 있습니다.", en: "Places to eat and drink across the hotel towers, golf course and beach." },
    items: [
      { name: { ko: "더 그랜드 비스트로", en: "The Grand Bistro" }, place: { ko: "인터컨티넨탈", en: "InterContinental" }, hours: { ko: "매일 17:00~22:30 (라운지 15:00~22:45)", en: "Daily 17:00-22:30 (lounge 15:00-22:45)" }, kind: { ko: "레스토랑·라운지", en: "Restaurant & lounge" }, image: "/facilities/grand-bistro.webp" },
      { name: { ko: "주바오쉬안", en: "Ju Bao Xuan" }, place: { ko: "인터컨티넨탈", en: "InterContinental" }, hours: { ko: "매일 17:00~22:30, 토 12:00~15:00 딤섬", en: "Daily 17:00-22:30, Sat dim sum 12:00-15:00" }, kind: { ko: "중식·딤섬", en: "Chinese & dim sum" }, image: "/facilities/ju-bao-xuan.webp" },
      { name: { ko: "진저", en: "Ginger" }, place: { ko: "인터컨티넨탈", en: "InterContinental" }, hours: { ko: "매일 06:00~15:00", en: "Daily 06:00-15:00" }, kind: { ko: "레스토랑", en: "Restaurant" }, image: "/facilities/ginger.webp" },
      { name: { ko: "코이 BBQ", en: "Khoi BBQ" }, place: { ko: "인터컨티넨탈", en: "InterContinental" }, hours: { ko: "목·금 17:00~21:00, 토 12:00~21:00", en: "Thu-Fri 17:00-21:00, Sat 12:00-21:00" }, kind: { ko: "바비큐", en: "Barbecue" }, image: "/facilities/khoi-bbq.webp" },
      { name: { ko: "레몬그라스", en: "Lemongrass" }, place: { ko: "홀리데이 인", en: "Holiday Inn Resort" }, hours: { ko: "매일 06:30~21:00", en: "Daily 06:30-21:00" }, kind: { ko: "레스토랑", en: "Restaurant" }, image: "/facilities/lemongrass.webp" },
      { name: { ko: "그랜드 푸드코트", en: "The Grand Food Court" }, place: { ko: "홀리데이 인", en: "Holiday Inn Resort" }, hours: { ko: "금~일 11:30~22:00", en: "Fri-Sun 11:30-22:00" }, kind: { ko: "푸드코트", en: "Food court" }, image: "/facilities/food-court.webp" },
      { name: { ko: "씨 솔트", en: "Sea Salt" }, place: { ko: "익소라", en: "Ixora" }, hours: { ko: "매일 06:30~22:30", en: "Daily 06:30-22:30" }, kind: { ko: "레스토랑", en: "Restaurant" }, image: "/facilities/sea-salt.webp" },
      { name: { ko: "비치 박스", en: "Beach Box" }, place: { ko: "익소라", en: "Ixora" }, hours: { ko: "매일 10:00~18:00", en: "Daily 10:00-18:00" }, kind: { ko: "해변 식음료", en: "Beach dining" }, image: "/facilities/beach-box.webp" },
      { name: { ko: "인피니티", en: "Infinity" }, place: { ko: "더 블러프 골프", en: "The Bluffs golf" }, hours: { ko: "매일 06:00~19:30", en: "Daily 06:00-19:30" }, kind: { ko: "베트남·인터내셔널", en: "Vietnamese & international" }, image: "/facilities/infinity.webp" },
      { name: { ko: "8 드래곤즈", en: "8 Dragons" }, place: { ko: "카지노", en: "Casino" }, hours: { ko: "24시간", en: "24 hours" }, kind: { ko: "아시안 퓨전", en: "Asian fusion" }, image: "/facilities/8-dragons.webp" },
      { name: { ko: "더 그랜드 카페", en: "The Grand Cafe" }, place: { ko: "인터컨티넨탈", en: "InterContinental" }, hours: { ko: "매일 07:30~22:00", en: "Daily 07:30-22:00" }, kind: { ko: "카페", en: "Cafe" }, image: "/facilities/grand-cafe.webp" },
      { name: { ko: "코럴 카페", en: "Coral Cafe" }, place: { ko: "홀리데이 인", en: "Holiday Inn Resort" }, hours: { ko: "매일 10:00~18:00", en: "Daily 10:00-18:00" }, kind: { ko: "카페", en: "Cafe" }, image: "/facilities/coral-cafe.webp" },
      { name: { ko: "러시 카페", en: "Rush Cafe" }, place: { ko: "익소라", en: "Ixora" }, hours: { ko: "매일 07:30~22:30", en: "Daily 07:30-22:30" }, kind: { ko: "카페", en: "Cafe" }, image: "/facilities/rush-cafe.webp" },
      { name: { ko: "풀 바", en: "Pool Bar" }, place: { ko: "인터컨티넨탈", en: "InterContinental" }, hours: { ko: "매일 10:00~18:00", en: "Daily 10:00-18:00" }, kind: { ko: "바", en: "Bar" }, image: "/facilities/pool-bar.webp" },
      { name: { ko: "더 비치", en: "The Beach" }, place: { ko: "홀리데이 인", en: "Holiday Inn Resort" }, hours: { ko: "매일 10:00~18:00", en: "Daily 10:00-18:00" }, kind: { ko: "비치 바", en: "Beach bar" }, image: "/facilities/the-beach.webp" },
      { name: { ko: "퓨얼 스포츠 바", en: "Fuel Sports Bar" }, place: { ko: "홀리데이 인", en: "Holiday Inn Resort" }, hours: { ko: "일~목 16:00~23:00, 금·토 16:00~24:00", en: "Sun-Thu 16:00-23:00, Fri-Sat 16:00-00:00" }, kind: { ko: "스포츠 바", en: "Sports bar" }, image: "/facilities/fuel-sports-bar.webp" },
      { name: { ko: "더 레어 캐스크 룸", en: "The Rare Cask Room" }, place: { ko: "더 블러프 골프", en: "The Bluffs golf" }, hours: { ko: "매일 06:00~19:30", en: "Daily 06:00-19:30" }, kind: { ko: "바", en: "Bar" }, image: "/facilities/rare-cask-room.webp" },
    ],
  },
  {
    id: "pool",
    title: { ko: "수영장", en: "Pools" },
    description: { ko: "리조트 수영장과 카바나를 이용할 수 있습니다. 익소라 풀빌라 객실에는 전용 수영장이 있습니다.", en: "Resort pools and cabanas. Ixora pool villas have their own private pools." },
    items: [
      { name: { ko: "야외 수영장", en: "Swimming pool" }, place: { ko: "리조트 공용", en: "Resort-wide" }, hours: { ko: "매일 06:00~19:00", en: "Daily 06:00-19:00" }, image: "/facilities/swimming-pool.webp" },
      { name: { ko: "풀 카바나", en: "Pool cabana" }, place: { ko: "인터컨티넨탈", en: "InterContinental" }, hours: { ko: "매일 06:00~18:00", en: "Daily 06:00-18:00" }, image: "/facilities/pool-cabana.webp" },
    ],
  },
  {
    id: "kids",
    title: { ko: "키즈클럽 & 가족", en: "Kids & family" },
    description: { ko: "아이와 함께 온 가족을 위한 공간입니다.", en: "Spaces for families travelling with children." },
    items: [
      { name: { ko: "키즈 쿼터", en: "Kids Quarter" }, place: { ko: "홀리데이 인", en: "Holiday Inn Resort" }, hours: { ko: "일~목 08:30~18:00, 금·토 08:30~20:00", en: "Sun-Thu 08:30-18:00, Fri-Sat 08:30-20:00" }, kind: { ko: "키즈클럽", en: "Kids club" }, image: "/facilities/kids-quarter.webp" },
      { name: { ko: "익소라 키즈클럽", en: "Ixora Kids Club" }, place: { ko: "익소라", en: "Ixora" }, hours: { ko: "일~목 08:30~18:00, 금·토 08:30~20:00", en: "Sun-Thu 08:30-18:00, Fri-Sat 08:30-20:00" }, kind: { ko: "키즈클럽", en: "Kids club" }, image: "/facilities/ixora-kids-club.webp" },
      { name: { ko: "파크랜드", en: "Parkland" }, place: { ko: "홀리데이 인", en: "Holiday Inn Resort" }, hours: { ko: "매일 07:00~18:00", en: "Daily 07:00-18:00" }, kind: { ko: "야외 공원", en: "Outdoor park" }, image: "/facilities/parkland.webp" },
      { name: { ko: "그랜드 센트럴 파크", en: "The Grand Central Park" }, place: { ko: "인터컨티넨탈", en: "InterContinental" }, hours: { ko: "매일 07:00~18:00", en: "Daily 07:00-18:00" }, kind: { ko: "야외 공원", en: "Outdoor park" }, image: "/facilities/central-park.webp" },
      { name: { ko: "젠 가든", en: "Zen Garden" }, place: { ko: "인터컨티넨탈", en: "InterContinental" }, hours: { ko: "매일 09:00~18:00", en: "Daily 09:00-18:00" }, kind: { ko: "정원", en: "Garden" }, image: "/facilities/zen-garden.webp" },
    ],
  },
  {
    id: "activity",
    title: { ko: "즐길 거리", en: "Things to do" },
    description: { ko: "미니골프와 스크린 골프, 영화관까지. 객실 밖에서 보낼 시간을 채워 줍니다.", en: "From mini golf to the cinema, things to do beyond your room." },
    items: [
      { name: { ko: "퍼트퍼트 미니골프", en: "Putt-Putt Miniature Golf" }, place: { ko: "인터컨티넨탈", en: "InterContinental" }, hours: { ko: "매일 07:00~18:00", en: "Daily 07:00-18:00" }, kind: { ko: "미니골프", en: "Mini golf" }, image: "/facilities/mini-golf.webp" },
      { name: { ko: "스크린 골프", en: "Screen golf" }, place: { ko: "홀리데이 인 · 퓨얼 스포츠 바 안", en: "Holiday Inn Resort, inside Fuel Sports Bar" }, hours: { ko: "일~목 16:00~23:00, 금·토 16:00~24:00", en: "Sun-Thu 16:00-23:00, Fri-Sat 16:00-00:00" }, kind: { ko: "스크린 골프", en: "Screen golf" } },
      { name: { ko: "피클볼", en: "Pickleball" }, place: { ko: "홀리데이 인", en: "Holiday Inn Resort" }, hours: { ko: "매일 07:00~20:00", en: "Daily 07:00-20:00" }, kind: { ko: "스포츠", en: "Sport" }, image: "/facilities/pickleball.webp" },
      { name: { ko: "수상 스포츠", en: "Water sports" }, place: { ko: "리조트 공용", en: "Resort-wide" }, hours: { ko: "매일 07:00~18:00", en: "Daily 07:00-18:00" }, kind: { ko: "해양 액티비티", en: "Water activities" }, image: "/facilities/water-sports.webp" },
      { name: { ko: "워터 스쿠터", en: "Water scooter" }, place: { ko: "인터컨티넨탈", en: "InterContinental" }, hours: { ko: "월~목 09:00~17:00, 금~일 09:00~18:00", en: "Mon-Thu 09:00-17:00, Fri-Sun 09:00-18:00" }, kind: { ko: "해양 액티비티", en: "Water activities" }, image: "/facilities/water-scooter.webp" },
      { name: { ko: "베타 시네마", en: "Beta Cinema" }, place: { ko: "홀리데이 인", en: "Holiday Inn Resort" }, hours: { ko: "매일 08:00~23:00", en: "Daily 08:00-23:00" }, kind: { ko: "영화관", en: "Cinema" }, image: "/facilities/cinema.webp" },
      { name: { ko: "게임 존", en: "Game Zone" }, place: { ko: "홀리데이 인", en: "Holiday Inn Resort" }, hours: { ko: "매일 09:00~22:00", en: "Daily 09:00-22:00" }, kind: { ko: "게임룸", en: "Game room" }, image: "/facilities/game-zone.webp" },
      { name: { ko: "가라오케", en: "Karaoke" }, place: { ko: "인터컨티넨탈", en: "InterContinental" }, hours: { ko: "매일 10:00~23:00", en: "Daily 10:00-23:00" }, kind: { ko: "노래방", en: "Karaoke" }, image: "/facilities/karaoke.webp" },
      { name: { ko: "록시 나이트클럽", en: "Roxy Night Club" }, place: { ko: "인터컨티넨탈", en: "InterContinental" }, hours: { ko: "금·토 20:30~02:00", en: "Fri-Sat 20:30-02:00" }, kind: { ko: "나이트클럽", en: "Night club" }, image: "/facilities/night-club.webp" },
      { name: { ko: "워터 파운틴", en: "Water Fountain" }, place: { ko: "인터컨티넨탈", en: "InterContinental" }, hours: { ko: "매일 18:00~21:00", en: "Daily 18:00-21:00" }, kind: { ko: "분수", en: "Fountain" }, image: "/facilities/water-fountain.webp" },
    ],
  },
  {
    id: "wellness",
    title: { ko: "스파 & 피트니스", en: "Spa & fitness" },
    description: { ko: "호텔마다 스파와 24시간 피트니스 센터가 있습니다.", en: "Each hotel has a spa and a 24-hour fitness centre." },
    items: [
      { name: { ko: "더 그랜드 스파", en: "The Grand Spa" }, place: { ko: "인터컨티넨탈", en: "InterContinental" }, hours: { ko: "매일 09:00~23:00", en: "Daily 09:00-23:00" }, kind: { ko: "스파", en: "Spa" }, image: "/facilities/grand-spa.webp" },
      { name: { ko: "로터스 스파", en: "Lotus Spa" }, place: { ko: "홀리데이 인", en: "Holiday Inn Resort" }, hours: { ko: "목~일 09:00~23:00", en: "Thu-Sun 09:00-23:00" }, kind: { ko: "스파", en: "Spa" }, image: "/facilities/lotus-spa.webp" },
      { name: { ko: "마이아 스파", en: "Maia Spa" }, place: { ko: "익소라", en: "Ixora" }, hours: { ko: "금~일 09:00~18:00", en: "Fri-Sun 09:00-18:00" }, kind: { ko: "스파", en: "Spa" }, image: "/facilities/maia-spa.webp" },
      { name: { ko: "피트니스 센터", en: "Fitness Centre" }, place: { ko: "인터컨티넨탈", en: "InterContinental" }, hours: { ko: "24시간", en: "24 hours" }, image: "/facilities/fitness-intercontinental.webp" },
      { name: { ko: "피트니스 센터", en: "Fitness Centre" }, place: { ko: "홀리데이 인", en: "Holiday Inn Resort" }, hours: { ko: "24시간", en: "24 hours" }, image: "/facilities/fitness-holidayinn.webp" },
      { name: { ko: "피트니스 센터", en: "Fitness Centre" }, place: { ko: "익소라", en: "Ixora" }, hours: { ko: "24시간", en: "24 hours" }, image: "/facilities/fitness-ixora.webp" },
    ],
  },
  {
    id: "etc",
    title: { ko: "기타 시설", en: "Other" },
    description: { ko: "머무는 동안 필요한 편의 시설입니다.", en: "Everyday conveniences during your stay." },
    items: [
      { name: { ko: "TG 마트", en: "TG Mart" }, place: { ko: "인터컨티넨탈", en: "InterContinental" }, hours: { ko: "매일 08:30~22:00", en: "Daily 08:30-22:00" }, kind: { ko: "매점", en: "Shop" }, image: "/facilities/tg-mart.webp" },
    ],
  },
];

/** 시설 페이지 위쪽의 이동 버튼 목록. 첫 항목인 카지노가 "리조트 시설"의 첫 화면입니다. */
export const FACILITY_MENU: { href: string; label: Localized }[] = [
  { href: "/casino", label: { ko: "카지노", en: "Casino" } },
  ...FACILITY_SECTIONS.map((s) => ({ href: `/facilities/${s.id}`, label: s.title })),
];
