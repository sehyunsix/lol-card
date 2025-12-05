import { GlobalFonts, createCanvas, loadImage } from '@napi-rs/canvas';
import { SummonerProfile } from '@/types';
import QRCode from 'qrcode';

export async function generateCard(profile: SummonerProfile, storyUrl: string): Promise<Buffer> {
  const width = 600;
  const height = 338; // 16:9 aspect ratio closer to credit card
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  // --- 1. Background & Texture ---
  
  // Base Gradient based on Tier
  const tierColors: Record<string, [string, string]> = {
    IRON: ['#3c3c3c', '#1a1a1a'],
    BRONZE: ['#5c3a21', '#2a1a10'],
    SILVER: ['#708090', '#2f3640'],
    GOLD: ['#a17f1a', '#4a3b0a'],
    PLATINUM: ['#2a9d8f', '#0e3d36'],
    EMERALD: ['#10b981', '#042f2e'],
    DIAMOND: ['#3b82f6', '#1e3a8a'],
    MASTER: ['#9d4edd', '#4c1d95'],
    GRANDMASTER: ['#ef4444', '#7f1d1d'],
    CHALLENGER: ['#facc15', '#1e3a8a'], // Gold/Blue mix
    UNRANKED: ['#52525b', '#18181b'],
  };

  const [colorStart, colorEnd] = tierColors[profile.tier] || tierColors.UNRANKED;
  
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, colorStart);
  gradient.addColorStop(1, colorEnd);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Add Noise/Pattern (Simple Noise Implementation)
  ctx.save();
  ctx.globalAlpha = 0.05;
  for (let i = 0; i < width; i += 2) {
      for (let j = 0; j < height; j += 2) {
          if (Math.random() > 0.5) {
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(i, j, 2, 2);
          }
      }
  }
  ctx.restore();

  // Hexagon Pattern Overlay (Tech look)
  ctx.save();
  ctx.globalAlpha = 0.1;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1;
  const hexSize = 40;
  for (let y = 0; y < height + hexSize; y += hexSize * 0.866) {
      for (let x = 0; x < width + hexSize; x += hexSize * 1.5) {
          ctx.beginPath();
          // Draw hexagon approximate
          ctx.moveTo(x, y);
          ctx.lineTo(x + hexSize * 0.5, y - hexSize * 0.866 / 2);
          ctx.stroke();
      }
  }
  ctx.restore();

  // --- 2. Content ---

    // Font Setup
  const fontFamily = '"Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", sans-serif';

  // Tier Icon
  const tierIconMap: Record<string, string> = {
    IRON: 'iron',
    BRONZE: 'bronze',
    SILVER: 'silver',
    GOLD: 'gold',
    PLATINUM: 'platinum',
    EMERALD: 'emerald',
    DIAMOND: 'diamond',
    MASTER: 'master',
    GRANDMASTER: 'grandmaster',
    CHALLENGER: 'challenger',
    UNRANKED: 'unranked',
  };
  
  const tierIconName = tierIconMap[profile.tier] || 'provisional';
  const tierIconUrl = `https://opgg-static.akamaized.net/images/medals_new/${tierIconName}.png`;
  
  try {
    const tierIcon = await loadImage(tierIconUrl);
    // Draw Tier Icon (Left of Name)
    // Size: 64x64
    // Position: x=40, y=40 (roughly)
    ctx.drawImage(tierIcon, 40, 40, 64, 64);
  } catch (e) {
    console.error('Failed to load tier icon');
  }

  // Text Styles
  ctx.textAlign = 'left';
  
  // Summoner Name & Tag (Right of Tier Icon)
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = "rgba(0,0,0,0.5)";
  ctx.shadowBlur = 10;
  ctx.font = `bold 32px ${fontFamily}`;
  const nameX = 120; // 40 (margin) + 64 (icon) + 16 (gap)
  const nameY = 70;
  ctx.fillText(profile.name, nameX, nameY);
  
  ctx.fillStyle = '#cbd5e1';
  ctx.font = `20px ${fontFamily}`;
  ctx.fillText(`#${profile.tagLine}`, nameX, nameY + 24);

  // Reset Shadow
  ctx.shadowBlur = 0;

  // Tier & Rank (Large, Below Name area)
  // Match HeroCard: text-3xl/4xl -> approx 36-42px
  const contentStartY = 150;
  
  ctx.fillStyle = '#ffffff'; 
  ctx.font = `900 42px ${fontFamily}`; // Adjusted size to match HeroCard
  ctx.fillText(`${profile.tier}`, 40, contentStartY);
  
  ctx.font = `bold 28px ${fontFamily}`;
  ctx.fillText(`${profile.rank}`, 40, contentStartY + 36);
  
  // LP & Winrate
  ctx.fillStyle = '#e2e8f0';
  ctx.font = `bold 24px ${fontFamily}`;
  ctx.fillText(`${profile.leaguePoints} LP`, 40, contentStartY + 72);

  const winRateColor = profile.winRate >= 50 ? '#4ade80' : '#f87171';
  ctx.fillStyle = winRateColor;
  ctx.font = `20px ${fontFamily}`;
  ctx.fillText(`${profile.wins}W ${profile.losses}L (${profile.winRate.toFixed(1)}%)`, 40, contentStartY + 100);

  // --- 3. Champions (Right Side) ---
  // 2 Champions only
  // Text on Left, Image on Right
  
  let rightMargin = width - 40;
  let topMargin = 40;

  // Draw "MOST PLAYED" label
  ctx.save();
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.font = `bold 12px ${fontFamily}`;
  ctx.fillText('MOST PLAYED', rightMargin, topMargin);
  ctx.restore();

  let champY = topMargin + 20;
  
  for (const champ of profile.topChampions.slice(0, 2)) {
    try {
        const iconUrl = `https://ddragon.leagueoflegends.com/cdn/14.23.1/img/champion/${champ.championName}.png`;
        const image = await loadImage(iconUrl);
        
        // Champion Icon (Right aligned)
        const iconSize = 48;
        const iconX = rightMargin - iconSize;
        
        ctx.save();
        ctx.beginPath();
        ctx.arc(iconX + iconSize/2, champY + iconSize/2, iconSize/2, 0, Math.PI * 2, true);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(image, iconX, champY, iconSize, iconSize);
        
        // Border ring
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
        
        // Champ Name & Stats Text (Left of Icon)
        ctx.textAlign = 'right';
        ctx.fillStyle = '#ffffff';
        ctx.font = `bold 14px ${fontFamily}`;
        ctx.fillText(champ.championName, iconX - 10, champY + 20);
        
        ctx.fillStyle = '#94a3b8';
        ctx.font = `12px ${fontFamily}`;
        ctx.fillText(`${champ.wins} Wins`, iconX - 10, champY + 38);
        
        champY += 60; // Next row
    } catch (e) {
        console.error(`Failed to load icon for ${champ.championName}`);
    }
  }

  // --- 4. QR Code (Bottom Right) ---
  try {
    const qrDataUrl = await QRCode.toDataURL(storyUrl, { margin: 0, color: { dark: '#000000', light: '#ffffff' } });
    const qrImage = await loadImage(qrDataUrl);
    
    // White container for QR
    const qrSize = 60;
    const qrPadding = 5;
    const qrBoxSize = qrSize + qrPadding * 2;
    
    ctx.fillStyle = 'white';
    // Rounded rect for QR background
    const x = width - qrBoxSize - 20;
    const y = height - qrBoxSize - 20;
    const r = 8;
    
    ctx.beginPath();
    ctx.moveTo(x+r, y);
    ctx.arcTo(x+qrBoxSize, y, x+qrBoxSize, y+qrBoxSize, r);
    ctx.arcTo(x+qrBoxSize, y+qrBoxSize, x, y+qrBoxSize, r);
    ctx.arcTo(x, y+qrBoxSize, x, y, r);
    ctx.arcTo(x, y, x+qrBoxSize, y, r);
    ctx.closePath();
    ctx.fill();

    ctx.drawImage(qrImage, x + qrPadding, y + qrPadding, qrSize, qrSize);
  } catch (e) {
    console.error('Failed to generate QR code', e);
  }
  
  // Add Glassmorphism overlay at bottom (Optional, reduced opacity)
  /*
  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.fillRect(0, height - 80, width, 80);
  ctx.restore();
  */

  return canvas.toBuffer('image/png');
}
