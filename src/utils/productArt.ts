import type { WorthItem } from '../types';

const matches = [
  ['shoes', /운동화|러닝화|런닝화|스니커|신발|러닝슈즈|sneaker|running shoes/i],
  ['buds', /이어폰|버즈|earbuds|에어팟(?!\s*맥스)|airpods(?!\s*max)/i],
  ['headphones', /헤드폰|헤드셋|에어팟\s*맥스|headphone|airpods\s*max/i],
  ['watch', /워치|시계|watch/i],
  ['tablet', /태블릿|아이패드|갤럭시\s*탭|ipad|tablet/i],
  ['laptop', /노트북|맥북|컴퓨터|laptop|macbook/i],
  ['phone', /스마트폰|핸드폰|아이폰|갤럭시|iphone|휴대폰/i],
  ['cup', /텀블러|보온병|머그|tumbler/i],
  ['coffee', /커피|에스프레소|네스프레소|coffee/i],
  ['camera', /카메라|사진기|camera/i],
  ['book', /도서|책|독서|밀리의 서재|ebook/i],
  ['music', /뮤직|멜론|스포티파이|음악|music|spotify/i],
  ['video', /OTT|넷플릭스|유튜브|영화|디즈니|티빙|왓챠|netflix|youtube/i],
  ['gym', /운동|헬스|피트니스|짐 회원|gym|fitness/i],
] as const;

export function productArt(item: Pick<WorthItem, 'name' | 'category'>) {
  return matches.find(([, pattern]) => pattern.test(item.name))?.[0]
    ?? (item.category === 'membership' ? 'ticket' : item.category === 'subscription' ? 'calendar' : 'box');
}
