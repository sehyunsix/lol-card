import { NextRequest, NextResponse } from 'next/server';
import { getSummonerProfile } from '@/services/riot';
import { generateCard } from '@/services/image-generator';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { gameName, tagLine, region } = body;

    console.log('[Generate] Request:', { gameName, tagLine, region });

    if (!gameName || !tagLine || !region) {
      return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
    }

    // 1. Fetch summoner profile
    const profile = await getSummonerProfile(gameName, tagLine, region);
    if (!profile) {
      return NextResponse.json({ message: 'Summoner not found' }, { status: 404 });
    }

    console.log('[Generate] Profile fetched:', profile.name);

    // 2. Generate card image (no story URL needed)
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
    const imageBuffer = await generateCard(profile, baseUrl);
    
    console.log('[Generate] Card generated successfully');

    // 3. Return image directly as base64 for immediate download
    const base64Image = imageBuffer.toString('base64');

    return NextResponse.json({
      success: true,
      image: `data:image/png;base64,${base64Image}`,
      profile: {
        name: profile.name,
        tagLine: profile.tagLine,
        tier: profile.tier,
        rank: profile.rank,
      }
    });

  } catch (error: any) {
    console.error('[Generate] Error:', error);
    return NextResponse.json({ 
      message: 'Failed to generate card',
      error: error.message 
    }, { status: 500 });
  }
}
