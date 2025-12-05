#!/bin/bash

echo "🎬 Creating demo GIF..."

# Check if screenshots exist
if [ ! -d "public/demo" ]; then
  echo "❌ Screenshots not found. Run 'npm run capture-demo' first."
  exit 1
fi

# Create GIF from screenshots using ffmpeg
if command -v ffmpeg &> /dev/null; then
  echo "📸 Converting screenshots to GIF..."
  
  # Method 1: Using existing screenshots
  ffmpeg -framerate 0.5 \
    -pattern_type glob \
    -i 'public/demo/*.png' \
    -vf "fps=10,scale=800:-1:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse" \
    -loop 0 \
    public/demo.gif
  
  echo "✅ GIF created: public/demo.gif"
else
  echo "❌ ffmpeg not found. Install it with: brew install ffmpeg"
  exit 1
fi

echo "🎉 Demo GIF ready!"
echo "📝 Don't forget to update README.md with the GIF!"

