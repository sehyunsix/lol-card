# 🎮 LOL 3D Card Generator

<div align="center">

Generate stunning 3D cards showcasing your League of Legends achievements!

[![Next.js](https://img.shields.io/badge/Next.js-15-black)](https://nextjs.org/)
[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://www.typescriptlang.org/)
[![Open Source](https://img.shields.io/badge/Open%20Source-%E2%9D%A4-green)](https://github.com)

[Demo](#-demo) • [Features](#-features) • [Quick Start](#-quick-start) • [Tech Stack](#️-tech-stack)

</div>

---

## 🎥 Demo

![LOL Card Generator Demo](./public/demo.gif)

> 💡 **Try it now!** Enter your Riot ID and generate your personalized card in seconds.

## ✨ Features

<table>
<tr>
<td width="50%">

### 🎨 Beautiful 3D Cards
Interactive 3D cards with tier-based gradients, animations, and stunning visual effects

</td>
<td width="50%">

### 📊 Real-time Stats
Fetches live data directly from OP.GG including rank, LP, win rate, and champion stats

</td>
</tr>
<tr>
<td width="50%">

### 🖼️ Instant Download
Generate and download high-resolution PNG cards immediately - no waiting, no watermarks

</td>
<td width="50%">

### 📱 Fully Responsive
Perfect experience on desktop, tablet, and mobile devices with optimized layouts

</td>
</tr>
<tr>
<td width="50%">

### 🆓 100% Free
No payment, no registration, no limits - completely free and open source

</td>
<td width="50%">

### ⚡ Lightning Fast
Optimized performance with server-side rendering and efficient data fetching

</td>
</tr>
</table>

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/lol-card.git

# Navigate to project directory
cd lol-card

# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and start creating! 🎉

## 🎯 How It Works

```
1️⃣ Enter Riot ID → 2️⃣ Select Region → 3️⃣ Generate → 4️⃣ Download!
```

1. **Enter Riot ID** - Type your summoner name and tag (e.g., "Hide on bush #KR1")
2. **Select Region** - Choose your server (KR, NA, EUW, EUNE, JP)
3. **Generate** - Click the button and wait a few seconds for your card
4. **Download** - Your personalized 3D card is ready to share!

## 🛠️ Tech Stack

| Category | Technology |
|----------|-----------|
| **Framework** | [Next.js 15](https://nextjs.org/) (App Router) |
| **Styling** | [Tailwind CSS](https://tailwindcss.com/) |
| **Language** | [TypeScript](https://www.typescriptlang.org/) |
| **Image Generation** | [@napi-rs/canvas](https://github.com/Brooooooklyn/canvas) |
| **Data Source** | OP.GG Web Scraping (cheerio) |
| **QR Codes** | [qrcode](https://github.com/soldair/node-qrcode) |

## 📂 Project Structure

```
lol-card/
├── src/
│   ├── app/                    # Next.js app router
│   │   ├── api/
│   │   │   └── card/generate/  # Card generation API endpoint
│   │   ├── globals.css         # Global styles & animations
│   │   ├── layout.tsx          # Root layout
│   │   └── page.tsx           # Homepage
│   ├── components/
│   │   ├── CreateCardForm.tsx # Main form with instant preview
│   │   └── Navbar.tsx         # Navigation bar
│   ├── services/
│   │   ├── image-generator.ts # Canvas-based card rendering
│   │   └── riot.ts            # OP.GG data fetching & parsing
│   └── types/
│       └── index.ts           # TypeScript type definitions
├── public/                    # Static assets
├── scripts/                   # Demo capture scripts
└── README.md
```

## 🎨 Card Features

Each generated card includes:

- ✅ **Summoner name and tag** with stylized typography
- ✅ **Current tier and rank** with matching gradient colors
- ✅ **League Points (LP)** display
- ✅ **Win rate percentage** with W/L stats
- ✅ **Top 2 most played champions** with game counts
- ✅ **QR code** for easy sharing
- ✅ **Beautiful gradient background** matching your tier
- ✅ **High-resolution PNG** ready for social media

## 🎬 Creating Demo GIF

Want to create your own demo GIF?

```bash
# 1. Start the dev server
npm run dev

# 2. Capture screenshots
npm run capture-demo

# 3. Install ffmpeg (if not installed)
brew install ffmpeg

# 4. Create GIF
npm run create-gif
```

## 🤝 Contributing

Contributions are welcome! Here's how you can help:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

### Development Guidelines

- Write clean, readable code
- Follow the existing code style
- Test your changes thoroughly
- Update documentation as needed

## 📝 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Riot Games** for League of Legends
- **OP.GG** for providing player statistics
- **Open Source Community** for amazing tools and libraries

## ⭐ Show Your Support

If you like this project, please give it a ⭐ on GitHub!

## 📧 Contact

- **GitHub**: [@yourusername](https://github.com/yourusername)
- **Website**: [sobut.shop](https://sobut.shop)

---

<div align="center">

**Disclaimer**: This project is not affiliated with Riot Games.  
League of Legends and Riot Games are trademarks or registered trademarks of Riot Games, Inc.

Made with ❤️ by the community

</div>
