# Seil

**A calm wellbeing app that never keeps score.** Said “sail”.

Most mindfulness apps feel dull and clinical. I wanted something fun and tangible, so in Seil each part of life is a crystal you can choose, tap and watch light up.

Choose up to three crystals, do one small thing, and feel fine coming back.

### [Try Seil in your browser](https://seil.expo.app)

<p>
  <img src="docs/case-study/altar.jpg" width="24%" alt="Your altar: three chosen crystals glowing in a ring, with four more on a shelf below.">
  <img src="docs/case-study/crystal.jpg" width="24%" alt="A smiling amethyst above the question: What is taking up space in your mind?">
  <img src="docs/case-study/one-thing.jpg" width="24%" alt="One small habit on a large card, with an I did it button.">
  <img src="docs/case-study/progress.jpg" width="24%" alt="Progress: seven areas of life, each with its crystal. Some glow or sparkle.">
</p>

<sub>Screenshots use made-up entries.</sub>

## My role

Seil is my idea and my design. Before any code, I did market research, created user personas and designed the experience. I set the product rules, decided what to build and what to leave out, and tested releases on my iPhone.

I used Claude Code, an AI coding tool, to write the code from my designs. I approved a plan before each stage and sent back what didn’t feel right.

## Design decisions

- **No streaks or scores.** Crystals gain light as you use them and never fade because you were away.
- **One thing at a time.** One habit or goal fills the screen. There are at most three focus crystals and three open goals.
- **Private by design.** There are no accounts and no tracking, and what you write stays on your device.
- **A web app first.** It opens from a link, installs like a phone app and works offline.
- **Room for larger text.** When space runs out, the ring of crystals becomes a simple list.

## Problems solved

- **Saving on iPhone:** Safari doesn’t support the headers that the database’s simpler calls need. Seil uses only asynchronous calls, tested on an iPhone before building further.
- **Lost saves on a slow start:** every save now waits until the database is ready.
- **Unreliable offline setup:** the download is small, retries if refused, and checks each file so an outdated one is rejected.

## Built with

TypeScript, Expo, React Native for Web and SQLite, with 140 automated tests.

To run it, you need Node 22.13 or newer:

```bash
npm install
npm start
```

## Where it is now

Seil is live as an early version, with ten of twelve planned stages finished. Next, a small group will try it for about two weeks. It hasn’t been tested on an Android phone or by ear with a screen reader yet.
