// 4x4 crisp monospace ASCII glyph atlas (16 characters ordered cleanly by ink density).
// Zero mipmaps + generous safe padding around every cell eliminates square bleed completely.
export const KODAKKU_GLYPHS = [
  '.', ',', ':', ';',
  '-', '~', '=', '+',
  '*', 'x', '^', '%',
  '#', '@', '&', '$',
] as const;

export function createKodakkuGlyphAtlas(gl: WebGL2RenderingContext): WebGLTexture {
  const cell = 128;
  const grid = 4;
  const canvas = document.createElement('canvas');
  canvas.width = cell * grid;
  canvas.height = cell * grid;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('2D context unavailable for ASCII glyph atlas');
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 84px "JetBrains Mono", "Fira Code", Menlo, Consolas, monospace';

  for (let i = 0; i < 16; i++) {
    const ch = KODAKKU_GLYPHS[i];
    const col = i % grid;
    const row = Math.floor(i / grid);
    const cx = col * cell + cell * 0.5;
    const cy = row * cell + cell * 0.53;

    if (ch === '.') {
      // Crisp small circular ink dot for slot 0 fallback & darkest luminance
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx, cy + 4, 14, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.fillText(ch, cx, cy);
    }
  }

  const tex = gl.createTexture();
  if (!tex) throw new Error('Failed to create glyph atlas texture');
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
  // LINEAR without mipmaps keeps strokes sharp at tiny sizes with zero rectangular bleed
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.bindTexture(gl.TEXTURE_2D, null);
  return tex;
}
