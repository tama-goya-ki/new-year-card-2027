<p align="center"><a href="https://tama-goya-ki.github.io/new-year-card-2027/"><img src="img/demo.webp" width="270" alt="2026 が 2027 に変わり、袋を破ると、羊の光るカードが出てくる / 2026 turns into 2027, the pack tears open, and shiny sheep cards come out"></a></p>

<h1 align="center">あけおめカード 2027</h1>

<p align="center">袋を破ると、光るカードが出てくる年賀カードです！<br><a href="https://tama-goya-ki.github.io/new-year-card-2027/"><b>さわってみる</b></a> ・ <a href="#english">English</a></p>

作ってみたい人は、まねしていいよ〜！絵とことばを替えるだけで、自分のカードになります。

## 自分のカードにする

1. 右上の **Use this template**（か **Code → Download ZIP**）で、まるごと持っていく
2. `config.js` をひらいて、年・絵・カードの名前・ひとことを書きかえる
3. 自分の絵を `img/` に入れる（カードは 756×1066 くらい、始まりの画面は 832×1248 くらいの縦長）
4. **Settings → Pages** で `main` をえらぶと、URL ができるので、友だちに送る

インストールするものはありません。手元で見るときは、このフォルダで `python3 -m http.server` を動かして、`http://localhost:8000` をひらいてください。

> [!NOTE]
> GitHub Pages のページは、だれでも見られます。人の写真を入れるときは、本人に聞いてからにしてね。

## 中身

| ファイル | すること |
| --- | --- |
| `config.js` | 年・絵・ことば。**さわるのは、ほぼここだけ** |
| `app.js` | タップ → 袋を破る → カード、の流れ |
| `pack.js` | 袋。なぞった分だけ、帯がめくれて破れる |
| `foil.js` | 袋のきらきらの銀紙と、空の星 |
| `shine.js` | カードの虹とラメ。スマホをかたむけると動く |
| `num3d.js` / `hny3d.js` | ×の粒で描いた、立体の数字と「HAPPY NEW YEAR」 |

- ことばは、見る人のスマホに合わせて日本語か英語になります。`?lang=ja` か `?lang=en` をつけると、えらべます
- 「動きを減らす」にしている人には、動きをおさえて出します

## 作り方

デザイナーが、AI に手伝ってもらって作りました。どんな見た目と動きにしたいかをことばで伝えて、出てきたものを自分のスマホでさわって、気になるところを直す、のくり返しです。羊と富士山の絵も AI で作っています。

## 使っていい範囲

コードも絵も、好きに使って OK です（[MIT License](LICENSE)）。直しても、仕事に使っても大丈夫。文字は Google Fonts の [Doto](https://fonts.google.com/specimen/Doto) と [DotGothic16](https://fonts.google.com/specimen/DotGothic16) です。

---

<h2 id="english">English</h2>

A New Year card you tear open. Swipe across the pack and shiny holographic cards come out. 2027 is the Year of the Sheep in Japan!

**[Try it](https://tama-goya-ki.github.io/new-year-card-2027/?lang=en)**, and feel free to copy it and make your own.

1. Click **Use this template** (or **Code → Download ZIP**)
2. Open `config.js` and change the years, pictures, card names and message
3. Put your pictures in `img/` (cards about 756×1066, start screen about 832×1248, portrait)
4. Turn on **Settings → Pages** for `main`, then send the link to your friends

There is nothing to install and no build step. To see it on your computer, run `python3 -m http.server` in this folder and open `http://localhost:8000`.

Pages on GitHub Pages are public, so please ask before you put someone's photo in a card.

I'm a designer, and I made this with help from AI: I described how it should look and move, tried it on my phone, and kept fixing the bits that felt off. The sheep and Mt. Fuji pictures are AI-generated too. Code and pictures are free to use under the [MIT License](LICENSE).
