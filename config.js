// ここだけ書きかえれば、自分のカードになります / Edit this file to make your own card
window.CARD = {
  from: 2026, // 始まりの画面の数字 / the year on the start screen
  to: 2027,   // タップしたあとの数字 / the year after the tap
  start: 'img/fuji.jpg', // 始まりの画面と、袋の絵 / picture for the start screen and the pack
  cards: [
    { img: 'img/card-1.jpg', name: 'HELLO 2027', alt: { ja: '初日の出の前で、白い羊が跳ねている絵', en: 'A white sheep leaping in front of the first sunrise' } },
    { img: 'img/card-2.jpg', name: 'THANK YOU 2026', alt: { ja: '月の夜空を、羊が走っている絵', en: 'A sheep running across a moonlit sky' } },
    { img: 'img/card-3.jpg', name: 'SEE YOU SOON', alt: { ja: '虹の空を、2頭の羊が走っている絵', en: 'Two sheep running under a rainbow' } },
  ],
  message: { ja: 'ことしも、いい年になりますように！', en: 'Have a lovely new year!' },
};
