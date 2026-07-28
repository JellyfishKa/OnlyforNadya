/**
 * Рисует билет на canvas и отдаёт PNG.
 *
 * Раньше здесь был html-to-image: он рендерит DOM через SVG foreignObject,
 * что подвисало в тестах и известно проблемами в Safari на iOS. Canvas
 * предсказуем везде и не тянет зависимостей — а шрифты берём те же,
 * они уже загружены страницей.
 */

export interface TicketModel {
  title: string;
  subtitle: string;
  rows: { label: string; value: string }[];
  serial: string;
  note: string;
}

const W = 900;
const PAD = 56;
const ROW_H = 58;

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export async function renderTicket(model: TicketModel): Promise<Blob | null> {
  try {
    await document.fonts.ready;

    const height = PAD * 2 + 150 + model.rows.length * ROW_H + 150;
    const scale = 2;

    const canvas = document.createElement('canvas');
    canvas.width = W * scale;
    canvas.height = height * scale;

    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.scale(scale, scale);

    // фон
    const bg = ctx.createLinearGradient(0, 0, W, height);
    bg.addColorStop(0, '#fff6f9');
    bg.addColorStop(0.55, '#fff9f2');
    bg.addColorStop(1, '#f4f5ff');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, height);

    // пунктирная рамка
    ctx.strokeStyle = 'rgba(200, 120, 150, 0.55)';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 8]);
    roundRect(ctx, 20, 20, W - 40, height - 40, 28);
    ctx.stroke();
    ctx.setLineDash([]);

    let y = PAD + 44;

    ctx.fillStyle = '#4a3a45';
    ctx.font = "700 42px Comfortaa, system-ui, sans-serif";
    ctx.fillText(model.title, PAD, y);

    y += 34;
    ctx.fillStyle = '#7d6b76';
    ctx.font = "400 20px Nunito, system-ui, sans-serif";
    ctx.fillText(model.subtitle, PAD, y);

    y += 52;

    for (const row of model.rows) {
      ctx.fillStyle = '#7d6b76';
      ctx.font = "400 22px Nunito, system-ui, sans-serif";
      ctx.textAlign = 'left';
      ctx.fillText(row.label, PAD, y);

      ctx.fillStyle = '#4a3a45';
      ctx.font = "700 24px Nunito, system-ui, sans-serif";
      ctx.textAlign = 'right';
      ctx.fillText(row.value, W - PAD, y);

      ctx.textAlign = 'left';
      ctx.strokeStyle = 'rgba(160, 120, 140, 0.3)';
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 5]);
      ctx.beginPath();
      ctx.moveTo(PAD, y + 14);
      ctx.lineTo(W - PAD, y + 14);
      ctx.stroke();
      ctx.setLineDash([]);

      y += ROW_H;
    }

    // печать
    y += 30;
    ctx.font = "400 30px Caveat, cursive";
    const sealWidth = ctx.measureText(model.serial).width + 44;
    ctx.save();
    ctx.translate(W - PAD - sealWidth / 2, y);
    ctx.rotate((-8 * Math.PI) / 180);
    ctx.strokeStyle = '#e8799a';
    ctx.lineWidth = 2.5;
    roundRect(ctx, -sealWidth / 2, -26, sealWidth, 46, 23);
    ctx.stroke();
    ctx.fillStyle = '#c9557a';
    ctx.textAlign = 'center';
    ctx.fillText(model.serial, 0, 6);
    ctx.restore();
    ctx.textAlign = 'left';

    y += 52;
    ctx.fillStyle = '#7d6b76';
    ctx.font = "400 17px Nunito, system-ui, sans-serif";
    ctx.fillText(model.note, PAD, y);

    return await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((blob) => resolve(blob), 'image/png'),
    );
  } catch (error) {
    console.error('Не удалось нарисовать билет', error);
    return null;
  }
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 10000);
}
